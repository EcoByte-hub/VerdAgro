import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Logo } from "@/components/brand/logo";
import { env, integrations } from "@/lib/env";
import { AREAS, CARBONO, GASTOS, PAGARIA, PERFIS, SIM_TALVEZ_NAO, rotulo } from "@/lib/pesquisa/opcoes";

export const metadata: Metadata = {
  title: "Painel da pesquisa",
  description: "Resultados agregados da pesquisa do VerdAgro com produtores rurais e cooperativas.",
};

type Contagem = Record<string, number>;
type Estatisticas = {
  total: number;
  ultima: string | null;
  cidades: number;
  perfil: Contagem;
  uf: Contagem;
  culturas: Contagem;
  area_faixa: Contagem;
  praticas: Contagem;
  carbono_antes: Contagem;
  gasto_consultoria: Contagem;
  cooperativa: Contagem;
  apresentaria: Contagem;
  usaria: Contagem;
  pagaria: Contagem;
  origem: Contagem;
  contas_produtor: number;
  propriedades: number;
  citacoes_pendentes?: number;
  citacoes: {
    nome: string;
    cidade: string | null;
    uf: string | null;
    area: string | null;
    culturas: string[];
    comentario: string | null;
  }[];
};

async function buscar(): Promise<Estatisticas | null> {
  if (!integrations.supabase) return null;
  const supabase = createClient(env.supabaseUrl!, env.supabasePublishableKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.rpc("pesquisa_estatisticas");
  if (error) {
    console.error("[pesquisa] falha no painel", error.code);
    return null;
  }
  return data as Estatisticas;
}

function Numero({ valor, rotulo: r, detalhe }: { valor: number | string; rotulo: string; detalhe?: string }) {
  return (
    <div className="rounded-3xl border border-areia bg-palha-50 p-5">
      <p className="font-display-soft text-4xl text-mata-900">{valor}</p>
      <p className="mt-1 text-sm font-semibold text-tinta">{r}</p>
      {detalhe && <p className="mt-1 text-xs text-tinta-soft">{detalhe}</p>}
    </div>
  );
}

function Barras({
  titulo,
  dados,
  nomes,
  total,
}: {
  titulo: string;
  dados: Contagem;
  nomes?: readonly { valor: string; rotulo: string }[];
  total: number;
}) {
  const ordem = nomes
    ? nomes.map((n) => [n.valor, dados[n.valor] ?? 0] as const)
    : Object.entries(dados).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...ordem.map(([, n]) => n));
  return (
    <section className="rounded-3xl border border-areia bg-palha-50 p-5">
      <h2 className="text-[15px] font-semibold text-tinta">{titulo}</h2>
      {ordem.length === 0 ? (
        <p className="mt-3 text-sm text-tinta-soft">Sem respostas ainda.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {ordem.map(([chave, n]) => (
            <li key={chave}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-tinta">{nomes ? rotulo(nomes, chave) : chave}</span>
                <span className="font-mono text-tinta-soft">
                  {n}
                  {total > 0 ? ` · ${Math.round((n / total) * 100)}%` : ""}
                </span>
              </div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-areia">
                <div className="h-full rounded-full bg-musgo" style={{ width: `${(n / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function Conteudo() {
  await connection();
  const e = await buscar();
  if (!e) return <p className="mt-10 text-tinta-soft">Painel indisponível no momento.</p>;

  const t = e.total;
  const usariaSim = e.usaria.sim ?? 0;
  const coopSim = e.cooperativa.sim ?? 0;
  const apresentaSim = e.apresentaria.sim ?? 0;

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Numero valor={t} rotulo="Pessoas entrevistadas" detalhe={`${e.cidades} cidades`} />
        <Numero
          valor={t ? `${Math.round((usariaSim / t) * 100)}%` : "–"}
          rotulo="Usariam a ferramenta"
          detalhe={`${usariaSim} de ${t} disseram sim`}
        />
        <Numero
          valor={coopSim}
          rotulo="Ligados a cooperativa"
          detalhe={`${apresentaSim} topam nos apresentar`}
        />
        <Numero
          valor={e.contas_produtor}
          rotulo="Contas de produtor no app"
          detalhe={`${e.propriedades} áreas mapeadas, incluindo contas de demonstração e de teste`}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Barras titulo="Usaria a ferramenta?" dados={e.usaria} nomes={SIM_TALVEZ_NAO} total={t} />
        <Barras titulo="Quanto pagaria" dados={e.pagaria} nomes={PAGARIA} total={t} />
        <Barras
          titulo="Experiência com crédito de carbono"
          dados={e.carbono_antes}
          nomes={CARBONO}
          total={t}
        />
        <Barras
          titulo="Já gastou com consultoria ou certificação"
          dados={e.gasto_consultoria}
          nomes={GASTOS}
          total={t}
        />
        <Barras titulo="Práticas de manejo adotadas" dados={e.praticas} total={t} />
        <Barras titulo="Culturas e criações" dados={e.culturas} total={t} />
        <Barras titulo="Tamanho da área" dados={e.area_faixa} nomes={AREAS} total={t} />
        <Barras titulo="Perfil" dados={e.perfil} nomes={PERFIS} total={t} />
        <Barras titulo="Estado" dados={e.uf} total={t} />
        <Barras titulo="Quem trouxe a resposta" dados={e.origem} total={t} />
      </div>

      <section className="mt-6 rounded-3xl bg-mata-900 p-6 text-palha">
        <h2 className="eyebrow text-broto">O que disseram (com autorização)</h2>
        {e.citacoes.length === 0 ? (
          <p className="mt-3 text-palha/70">
            Nenhum depoimento publicado ainda.
            {e.citacoes_pendentes ? ` ${e.citacoes_pendentes} aguardando revisão da equipe.` : ""}
          </p>
        ) : (
          <ul className="mt-4 grid gap-4">
            {e.citacoes.map((c, i) => (
              <li key={i} className="border-t border-palha/10 pt-4 first:border-0 first:pt-0">
                {c.comentario && <p className="font-display-soft text-xl">“{c.comentario}”</p>}
                <p className="mt-2 text-sm text-palha/70">
                  {c.nome}
                  {c.cidade ? `, ${c.cidade}` : ""}
                  {c.uf ? `/${c.uf}` : ""}
                  {c.area ? ` · ${rotulo(AREAS, c.area)}` : ""}
                  {c.culturas?.length ? ` · ${c.culturas.join(", ")}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-6 text-xs text-tinta-soft">
        Dados coletados pela pesquisa pública do VerdAgro.{" "}
        {e.ultima
          ? `Última resposta: ${new Date(e.ultima).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.`
          : ""}{" "}
        Os números são das respostas recebidas, sem amostragem estatística.
      </p>
    </>
  );
}

export default function PainelPesquisa() {
  return (
    <main className="flex flex-1 flex-col bg-palha">
      <div className="mx-auto w-full max-w-5xl flex-1 px-5 py-6">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <Link
            href="/pesquisa"
            className="text-sm font-semibold text-musgo underline-offset-4 hover:underline"
          >
            Responder a pesquisa
          </Link>
        </div>
        <p className="mt-8 eyebrow text-musgo">Validação com produtores</p>
        <h1 className="mt-3 font-display-soft text-4xl text-mata-900 sm:text-5xl">Painel da pesquisa</h1>
        <Suspense fallback={<p className="mt-10 text-tinta-soft">Carregando…</p>}>
          <Conteudo />
        </Suspense>
      </div>
    </main>
  );
}
