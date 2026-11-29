import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Sprout } from "lucide-react";
import { Carregando } from "@/components/app/carregando";
import { Cabecalho } from "@/components/app/cabecalho";
import { CardProjeto } from "@/components/projeto/card-projeto";
import { buttonClasses } from "@/components/ui/button";
import { EstadoVazio } from "@/components/ui/estado-vazio";
import { exigirPapel } from "@/lib/auth/sessao";
import { contarInteressesNovos, listarProjetosDoProdutor } from "@/lib/dados";

export const metadata: Metadata = { title: "Meus projetos" };

async function Conteudo() {
  const sessao = await exigirPapel("produtor");
  const [projetos, novosPorProjeto] = await Promise.all([
    listarProjetosDoProdutor(sessao),
    contarInteressesNovos(sessao),
  ]);

  return (
    <>
      <Cabecalho
        eyebrow="Projetos de carbono"
        titulo="Meus projetos"
        descricao="Edite os dados, acompanhe o estágio e escolha o que aparece no marketplace."
        acoes={
          <Link href="/produtor/projetos/nova" className={buttonClasses({ size: "sm" })}>
            <Sprout size={14} /> Novo projeto
          </Link>
        }
      />

      {/* os cards usam h3: este h2 (só para leitor de tela) mantém a ordem dos títulos */}
      <h2 className="sr-only">Seus projetos</h2>
      {projetos.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projetos.map((p) => (
            <CardProjeto
              key={p.id}
              projeto={p}
              href={`/produtor/projetos/${p.id}`}
              mostrarPublicacao
              interessesNovos={novosPorProjeto[p.id]}
            />
          ))}
        </div>
      ) : (
        <EstadoVazio
          icone={Sprout}
          titulo="Nenhum projeto ainda"
          descricao="Gere o diagnóstico de uma propriedade para descobrir oportunidades, ou cadastre um projeto direto."
          acao={
            <>
              <Link href="/produtor/projetos/nova" className={buttonClasses({ size: "sm" })}>
                <Sprout size={16} aria-hidden /> Novo projeto
              </Link>
              <Link href="/produtor" className={buttonClasses({ variant: "secondary", size: "sm" })}>
                Ver propriedades
              </Link>
            </>
          }
        />
      )}
    </>
  );
}

export default function MeusProjetosPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <Conteudo />
    </Suspense>
  );
}
