"use client";

import { useEffect, useState, useTransition } from "react";
import {
  AlertTriangle,
  Check,
  CloudSun,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Satellite,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { executarDiagnostico } from "@/app/(app)/produtor/propriedades/[id]/actions";
import { Contador } from "@/components/movimento/contador";
import { useAnimarAoMontar } from "@/components/movimento/use-animar-ao-montar";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import type { DiagnosticoSalvo } from "@/lib/dados/diagnosticos";
import { AVISO_PRELIMINAR, ROTULO_PRATICA } from "@/lib/diagnostico/schema";
import { guardarSugestao, sugestaoDaOportunidade } from "@/lib/projeto-sugerido";
import { cn } from "@/lib/utils";
import { GraficoNdvi } from "./grafico-ndvi";

const ETAPAS = [
  "Lendo dados da propriedade",
  "Consultando satélite (NDVI)",
  "Cruzando dados climáticos",
  "Interpretando com IA",
];

const FONTES = [
  { icone: Satellite, rotulo: "Satélite Sentinel-2" },
  { icone: CloudSun, rotulo: "Clima NASA POWER" },
  { icone: Sparkles, rotulo: "Interpretação com IA" },
];

const ROTULO_IA: Record<DiagnosticoSalvo["resultado"]["origem"]["ia"], string> = {
  zai: "GLM · Z.AI",
  claude: "Claude",
  demo: "demo",
};

export function PainelDiagnostico({
  propriedadeId,
  diagnosticoInicial,
  erroInicial,
}: {
  propriedadeId: string;
  diagnosticoInicial: DiagnosticoSalvo | null;
  erroInicial?: string;
}) {
  const [diagnostico, setDiagnostico] = useState(diagnosticoInicial);
  const [erro, setErro] = useState(erroInicial);

  // Quando o servidor traz outro diagnóstico salvo (depois de gerar, ou ao atualizar a página),
  // o painel passa a mostrar esse. Ajustar o estado aqui, em vez de remontar o painel com uma
  // `key` nova, mantém o botão no lugar: o foco do teclado não se perde ao chegar o resultado.
  const versaoDoServidor = diagnosticoInicial?.criadoEm ?? (erroInicial ? "erro" : "sem-registro");
  const [versaoVista, setVersaoVista] = useState(versaoDoServidor);
  if (versaoDoServidor !== versaoVista) {
    setVersaoVista(versaoDoServidor);
    setDiagnostico(diagnosticoInicial);
    setErro(erroInicial);
  }

  /** só para leitor de tela: o resultado em si é longo demais para ser anunciado */
  const [aviso, setAviso] = useState("");
  const [pendente, iniciar] = useTransition();

  const gerar = () => {
    // aria-disabled (e não disabled): o botão continua focável e o teclado não perde o lugar
    if (pendente) return;
    setAviso("Gerando o diagnóstico. Isso leva alguns segundos.");
    iniciar(async () => {
      setErro(undefined);
      try {
        const resposta = await executarDiagnostico(propriedadeId);
        if (resposta.ok) {
          setDiagnostico({ resultado: resposta.resultado, criadoEm: resposta.criadoEm });
          setAviso("Diagnóstico pronto. O resultado está logo abaixo.");
        } else {
          setErro(resposta.erro);
          setAviso("");
        }
      } catch {
        setErro("Não foi possível gerar o diagnóstico agora. Tente novamente.");
        setAviso("");
      }
    });
  };

  return (
    <section
      aria-labelledby="titulo-diagnostico"
      className="superficie-escura overflow-hidden rounded-[var(--radius-card)] bg-mata-900 text-palha"
    >
      <p role="status" className="sr-only">
        {aviso}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-mata-700 px-6 py-4">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-broto" aria-hidden />
          <h2 id="titulo-diagnostico" className="font-display-soft text-xl">
            Diagnóstico Inteligente
          </h2>
        </div>
        <Button
          onClick={gerar}
          aria-disabled={pendente}
          size="sm"
          className="aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          {pendente ? (
            <Loader2 size={16} className="animate-spin" aria-hidden />
          ) : diagnostico ? (
            <RotateCcw size={16} aria-hidden />
          ) : (
            <Sparkles size={16} aria-hidden />
          )}
          {pendente ? "Analisando..." : diagnostico ? "Gerar novamente" : "Gerar diagnóstico"}
        </Button>
      </div>

      <div className="p-6">
        {diagnostico && !pendente && (
          <p className="mb-4 text-sm text-palha/70">
            {diagnostico.criadoEm ? (
              <>
                Salvo em{" "}
                <time dateTime={diagnostico.criadoEm}>
                  {new Date(diagnostico.criadoEm).toLocaleString("pt-BR", {
                    dateStyle: "short",
                    timeStyle: "short",
                    timeZone: "America/Sao_Paulo",
                  })}
                </time>
              </>
            ) : (
              "Resultado demonstrativo, não salvo no banco."
            )}
          </p>
        )}

        {pendente && <Etapas />}

        {!pendente && !diagnostico && !erro && <SemDiagnostico />}

        {!pendente && erro && (
          <div role="alert" className="mb-4 flex gap-3 rounded-2xl border border-erro/40 bg-erro/15 p-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-erro/30">
              <AlertTriangle size={18} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-semibold">
                {erro === erroInicial
                  ? "Não foi possível carregar o diagnóstico"
                  : "Não foi possível gerar o diagnóstico"}
              </p>
              <p className="mt-1 text-sm text-palha/80">{erro}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {erro === erroInicial ? (
                  <a
                    href={`/produtor/propriedades/${propriedadeId}`}
                    className="text-sm font-semibold text-broto underline underline-offset-4"
                  >
                    Atualizar página
                  </a>
                ) : (
                  <Button size="sm" variant="secondary" onClick={gerar}>
                    <RotateCcw size={14} aria-hidden /> Tentar de novo
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {!pendente && diagnostico && <Resultado r={diagnostico.resultado} propriedadeId={propriedadeId} />}
      </div>
    </section>
  );
}

/** As etapas acendem uma a uma; a última gira até a resposta chegar. */
function Etapas() {
  const [atual, setAtual] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setAtual((a) => Math.min(a + 1, ETAPAS.length - 1)), 1600);
    return () => clearInterval(id);
  }, []);

  return (
    <ol className="space-y-3 py-6">
      {ETAPAS.map((etapa, i) => {
        const feita = i < atual;
        const agora = i === atual;
        return (
          <li
            key={etapa}
            className={cn(
              "flex items-center gap-3 font-mono text-sm transition-colors duration-500",
              feita ? "text-palha/80" : agora ? "text-palha" : "text-palha/60",
            )}
          >
            <span className="grid size-5 shrink-0 place-items-center" aria-hidden>
              {feita ? (
                <Check size={15} strokeWidth={3} className="text-broto" />
              ) : agora ? (
                <Loader2 size={15} className="animate-spin text-broto" />
              ) : (
                <span className="size-2.5 rounded-full border border-dashed border-palha/60" />
              )}
            </span>
            {etapa}
            <span className="sr-only">{feita ? "(concluída)" : agora ? "(em andamento)" : "(a seguir)"}</span>
          </li>
        );
      })}
    </ol>
  );
}

function SemDiagnostico() {
  return (
    <div className="py-6 text-center">
      <ul className="flex flex-wrap justify-center gap-2" aria-label="Fontes do diagnóstico">
        {FONTES.map(({ icone: Icone, rotulo }) => (
          <li
            key={rotulo}
            className="flex items-center gap-1.5 rounded-full border border-mata-700 bg-mata-800 px-3 py-1.5 text-xs text-palha/80"
          >
            <Icone size={14} className="text-broto" aria-hidden /> {rotulo}
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-4 max-w-md text-palha/80">
        Cruze satélite, clima e IA para descobrir práticas, oportunidades e o que precisa ser comprovado.
      </p>
    </div>
  );
}

/** Bloco que "brota" na entrada, em sequência (atraso pela ordem). */
function Surge({
  animar,
  ordem,
  className,
  children,
}: {
  animar: boolean;
  ordem: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(className, animar && "motion-safe:animate-brotar")}
      style={animar ? { animationDelay: `${ordem * 70}ms` } : undefined}
    >
      {children}
    </div>
  );
}

function Resultado({ r, propriedadeId }: { r: DiagnosticoSalvo["resultado"]; propriedadeId: string }) {
  const { diagnostico: d, indicadores: ind } = r;
  // Anima quando o resultado acaba de ser gerado (ou se chega navegando); num recarregar, não
  const animar = useAnimarAoMontar();
  const indicadores: { rotulo: string; valor: number | null; casas?: number; sufixo?: string }[] = [
    { rotulo: "NDVI médio", valor: ind.ndviMedio, casas: 2 },
    { rotulo: "NDVI na seca", valor: ind.ndviSeca, casas: 2 },
    { rotulo: "Chuva no ano", valor: ind.precipitacaoAnualMm, sufixo: " mm" },
    { rotulo: "Meses secos", valor: ind.mesesSecos },
  ];

  return (
    <div className="space-y-6">
      <Surge animar={animar} ordem={0} className="flex flex-wrap gap-2">
        <Tag kind="estimativa" className="border-cerrado-300 text-cerrado-300">
          Estimativa preliminar
        </Tag>
        <Tag kind="demo" className="whitespace-normal text-palha/70">
          Satélite: {r.origem.ndvi === "sentinel-2" ? "Sentinel-2" : "demo"} · Clima:{" "}
          {r.origem.clima === "nasa-power" ? "NASA POWER" : "demo"} · IA: {ROTULO_IA[r.origem.ia]}
        </Tag>
      </Surge>

      <Surge animar={animar} ordem={1}>
        <p className="text-lg leading-relaxed">{d.resumo}</p>
      </Surge>

      <dl className="grid gap-3 sm:grid-cols-4">
        {indicadores.map((x, i) => (
          <Surge
            key={x.rotulo}
            animar={animar}
            ordem={2 + i}
            className="flex flex-col-reverse rounded-2xl border border-mata-700 bg-mata-800 p-4"
          >
            <dt className="mt-1 text-xs text-palha/70">{x.rotulo}</dt>
            <dd className="font-display-soft text-2xl text-broto">
              {x.valor === null ? (
                <>
                  <span aria-hidden>—</span>
                  <span className="sr-only">sem dado</span>
                </>
              ) : (
                <Contador valor={x.valor} casas={x.casas} sufixo={x.sufixo} atraso={(2 + i) * 70 + 150} />
              )}
            </dd>
          </Surge>
        ))}
      </dl>

      <Surge animar={animar} ordem={6} className="rounded-2xl border border-mata-700 bg-mata-800/60 p-4">
        {r.ndvi ? (
          <GraficoNdvi serie={r.ndvi} animar={animar} />
        ) : (
          <p className="text-sm text-palha/70">Série de NDVI não disponível neste registro.</p>
        )}
      </Surge>

      <div className="grid gap-4 lg:grid-cols-2">
        <Bloco titulo="Práticas identificadas" animar={animar} ordem={7}>
          {d.praticasIdentificadas.map((p) => (
            <Item key={p.pratica} marcador="solido" titulo={ROTULO_PRATICA[p.pratica]} texto={p.evidencia} />
          ))}
        </Bloco>
        <Bloco titulo="Oportunidades de melhoria" animar={animar} ordem={8}>
          {d.oportunidades.map((o) => (
            <Item
              key={o.titulo}
              marcador="tracejado"
              titulo={o.titulo}
              texto={o.descricao}
              acao={{
                href: `/produtor/projetos/nova?propriedade=${propriedadeId}&pratica=${o.pratica}&titulo=${encodeURIComponent(o.titulo)}`,
                rotulo: `Criar projeto: ${ROTULO_PRATICA[o.pratica]}`,
                // Leva descrição, objetivo e metodologia sugeridos ao formulário (sem passar pela URL)
                aoClicar: () => guardarSugestao(sugestaoDaOportunidade(propriedadeId, o)),
              }}
            />
          ))}
        </Bloco>
        <Bloco titulo="Documentos necessários" animar={animar} ordem={9}>
          {d.documentosNecessarios.map((doc) => (
            <Item key={doc.documento} marcador="doc" titulo={doc.documento} texto={doc.motivo} />
          ))}
        </Bloco>
        <Bloco titulo="Próximas etapas" animar={animar} ordem={10}>
          {d.proximasEtapas.map((e, i) => (
            <Item key={e} marcador={i + 1} titulo={e} />
          ))}
        </Bloco>
      </div>

      {d.pontosAComprovar.length > 0 && (
        <Bloco titulo="Precisa ser comprovado" animar={animar} ordem={11}>
          {d.pontosAComprovar.map((p) => (
            <Item key={p} marcador="tracejado" titulo={p} />
          ))}
        </Bloco>
      )}

      {d.alertas.length > 0 && (
        <Surge animar={animar} ordem={12}>
          <h3 className="sr-only">Alertas</h3>
          <ul className="space-y-2">
            {d.alertas.map((a) => (
              <li key={a} className="flex items-start gap-2 text-sm text-cerrado-300">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {a}
              </li>
            ))}
          </ul>
        </Surge>
      )}

      <Surge animar={animar} ordem={13}>
        <p className="border-t border-mata-700 pt-4 text-xs leading-relaxed text-palha/70">
          {AVISO_PRELIMINAR}
        </p>
      </Surge>
    </div>
  );
}

function Bloco({
  titulo,
  animar,
  ordem,
  children,
}: {
  titulo: string;
  animar: boolean;
  ordem: number;
  children: React.ReactNode;
}) {
  return (
    <Surge animar={animar} ordem={ordem} className="rounded-2xl border border-mata-700 bg-mata-800/60 p-4">
      <h3 className="text-sm font-semibold text-palha/90">{titulo}</h3>
      <ul className="mt-3 space-y-3">{children}</ul>
    </Surge>
  );
}

function Item({
  marcador,
  titulo,
  texto,
  acao,
}: {
  marcador: "solido" | "tracejado" | "doc" | number;
  titulo: string;
  texto?: string;
  /** chamada para ação ligada ao item (ex.: criar projeto a partir da oportunidade) */
  acao?: { href: string; rotulo: string; aoClicar?: () => void };
}) {
  return (
    <li className="flex gap-3 text-sm">
      {marcador === "solido" && (
        <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-broto text-mata-900">
          <Check size={10} strokeWidth={3.5} aria-hidden />
        </span>
      )}
      {marcador === "tracejado" && (
        <span className="mt-0.5 size-4 shrink-0 rounded-full border border-dashed border-cerrado-300" />
      )}
      {marcador === "doc" && <FileText size={16} className="mt-0.5 shrink-0 text-palha/60" aria-hidden />}
      {typeof marcador === "number" && (
        <span className="mt-px w-4 shrink-0 font-mono text-xs text-broto">{marcador}.</span>
      )}
      <span>
        <span className="text-palha">{titulo}</span>
        {texto && <span className="mt-0.5 block text-palha/70">{texto}</span>}
        {acao && (
          <Link
            href={acao.href}
            onClick={acao.aoClicar}
            className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-broto underline-offset-4 hover:underline"
          >
            <Plus size={12} className="shrink-0" aria-hidden /> {acao.rotulo}
          </Link>
        )}
      </span>
    </li>
  );
}
