import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MapPinned, Plus } from "lucide-react";
import { Suspense } from "react";
import { Carregando } from "@/components/app/carregando";
import { Cabecalho } from "@/components/app/cabecalho";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EstadoVazio } from "@/components/ui/estado-vazio";
import { exigirPapel } from "@/lib/auth/sessao";
import { listarPropriedades } from "@/lib/dados";
import type { Pratica } from "@/lib/dados/tipos";
import { PRATICAS } from "@/lib/diagnostico/schema";
import { FormularioNovoProjeto } from "./formulario-novo-projeto";

export const metadata: Metadata = { title: "Novo projeto" };

/**
 * Passo 3 da demo: o produtor cadastra um projeto a partir da propriedade e do
 * diagnóstico. A prática e o título chegam pré-preenchidos quando a origem é uma
 * oportunidade do diagnóstico (?propriedade=&pratica=&titulo=).
 */
export default function NovoProjetoPage({ searchParams }: PageProps<"/produtor/projetos/nova">) {
  // Sessão e searchParams são dados da requisição: lidos dentro do <Suspense>, o
  // resto da página entra no shell estático e a navegação não fica bloqueada.
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo searchParams={searchParams} />
    </Suspense>
  );
}

async function Conteudo({
  searchParams,
}: {
  searchParams: PageProps<"/produtor/projetos/nova">["searchParams"];
}) {
  const sessao = await exigirPapel("produtor");
  const [sp, propriedades] = await Promise.all([searchParams, listarPropriedades(sessao)]);

  const param = (nome: string) => (typeof sp[nome] === "string" ? sp[nome] : null);
  const praticaParam = param("pratica");
  const pratica =
    praticaParam && (PRATICAS as readonly string[]).includes(praticaParam) ? (praticaParam as Pratica) : null;
  const preSelecao = {
    propriedadeId: param("propriedade"),
    titulo: param("titulo")?.slice(0, 120) ?? null,
    pratica,
  };

  if (!propriedades.length) {
    return (
      <>
        <Cabecalho eyebrow="Projetos de carbono" titulo="Novo projeto" />
        <EstadoVazio
          icone={MapPinned}
          titulo="Cadastre uma propriedade primeiro"
          descricao="Todo projeto nasce dentro de uma propriedade: o diagnóstico e a área disponível vêm dela."
          acao={
            <Link href="/produtor/propriedades/nova" className={buttonClasses({ size: "sm" })}>
              <Plus size={16} aria-hidden /> Nova propriedade
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      <Cabecalho
        eyebrow="Projetos de carbono"
        titulo="Novo projeto"
        descricao="Defina a prática e a área de projeto — depois publique no marketplace quando quiser."
        acoes={
          <Link href="/produtor/projetos" className={buttonClasses({ variant: "ghost", size: "sm" })}>
            <ArrowLeft size={14} /> Meus projetos
          </Link>
        }
      />

      <Card>
        <FormularioNovoProjeto
          propriedades={propriedades.map((p) => ({
            id: p.id,
            nome: p.nome,
            municipio: p.municipio,
            uf: p.uf,
            areaHa: p.areaHa,
            isDemo: p.isDemo,
          }))}
          inicial={preSelecao}
        />
      </Card>
    </>
  );
}
