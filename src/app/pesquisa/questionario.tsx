"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AREAS,
  CARBONO,
  CULTURAS,
  GASTOS,
  PAGARIA,
  PERFIS,
  PRATICAS,
  SIM_TALVEZ_NAO,
  UFS,
} from "@/lib/pesquisa/opcoes";
import { enviarPesquisa, type RespostaPesquisa } from "./actions";

type Estado = Omit<RespostaPesquisa, "consentimento" | "praticas"> & {
  consentimento: boolean;
  praticas: Record<string, { marcada: boolean; desde: string }>;
};

const ANO = new Date().getFullYear();
const ANOS = Array.from({ length: ANO - 1969 }, (_, i) => String(ANO - i));

function Opcao({
  ativa,
  onClick,
  children,
}: {
  ativa: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativa}
      className={cn(
        "flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-left text-[16px] font-medium transition-colors",
        ativa
          ? "border-musgo bg-musgo text-palha-50"
          : "border-areia bg-palha-50 text-tinta hover:border-musgo/50",
      )}
    >
      <span>{children}</span>
      <span
        className={cn(
          "grid size-6 shrink-0 place-items-center rounded-md border",
          ativa ? "border-broto bg-broto text-mata-900" : "border-argila",
        )}
        aria-hidden
      >
        {ativa && <Check size={16} strokeWidth={3} />}
      </span>
    </button>
  );
}

const campo =
  "h-14 w-full rounded-2xl border border-areia bg-palha-50 px-5 text-[16px] text-tinta outline-none focus:border-musgo";

export function Questionario({ origem }: { origem: string | null }) {
  const [passo, setPasso] = useState(0);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pendente, iniciar] = useTransition();
  const [r, setR] = useState<Estado>({
    origem: origem ?? undefined,
    perfil: undefined as unknown as Estado["perfil"],
    culturas: [],
    praticas: Object.fromEntries(PRATICAS.map((p) => [p, { marcada: false, desde: "" }])),
    autoriza_citar: false,
    consentimento: false,
  });

  const set = <K extends keyof Estado>(k: K, v: Estado[K]) => setR((s) => ({ ...s, [k]: v }));

  const passos = useMemo(
    () => [
      {
        titulo: "Uma pesquisa rápida sobre a sua terra",
        sub: "São 3 minutos, quase tudo com toques. Suas respostas ajudam a construir o VerdAgro, uma ferramenta que mostra o potencial ambiental da propriedade e o que falta para entrar no mercado de carbono.",
        ok: r.consentimento,
        corpo: (
          <label className="flex items-start gap-3 rounded-2xl border border-areia bg-palha-50 p-5 text-[15px] text-tinta-soft">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-[#2e5e43]"
              checked={r.consentimento}
              onChange={(e) => set("consentimento", e.target.checked)}
            />
            <span>
              Concordo em responder. As respostas ficam guardadas com a equipe EcoByte só para entender o produtor
              e melhorar o VerdAgro. Nada é vendido nem compartilhado, e posso pedir para apagar.
            </span>
          </label>
        ),
      },
      {
        titulo: "Você é…",
        ok: Boolean(r.perfil),
        corpo: (
          <div className="grid gap-3">
            {PERFIS.map((p) => (
              <Opcao key={p.valor} ativa={r.perfil === p.valor} onClick={() => set("perfil", p.valor)}>
                {p.rotulo}
              </Opcao>
            ))}
          </div>
        ),
      },
      {
        titulo: "Sobre você e a fazenda",
        sub: "Pode deixar em branco o que não quiser dizer.",
        ok: true,
        corpo: (
          <div className="grid gap-3">
            <input
              className={campo}
              placeholder="Seu primeiro nome"
              value={r.primeiro_nome ?? ""}
              onChange={(e) => set("primeiro_nome", e.target.value)}
              autoComplete="given-name"
            />
            <input
              className={campo}
              placeholder={r.perfil === "cooperativa" ? "Nome da cooperativa" : "Nome da fazenda ou sítio"}
              value={r.fazenda ?? ""}
              onChange={(e) => set("fazenda", e.target.value)}
            />
            <div className="grid grid-cols-[1fr_6.5rem] gap-3">
              <input
                className={campo}
                placeholder="Cidade"
                value={r.cidade ?? ""}
                onChange={(e) => set("cidade", e.target.value)}
                autoComplete="address-level2"
              />
              <select
                className={campo}
                value={r.uf ?? ""}
                onChange={(e) => set("uf", (e.target.value || null) as Estado["uf"])}
                aria-label="Estado"
              >
                <option value="">UF</option>
                {UFS.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>
        ),
      },
      {
        titulo: "O que você planta ou cria?",
        sub: "Pode marcar mais de um.",
        ok: (r.culturas?.length ?? 0) > 0,
        corpo: (
          <div className="grid grid-cols-2 gap-3">
            {CULTURAS.map((c) => {
              const ativa = r.culturas?.includes(c) ?? false;
              return (
                <Opcao
                  key={c}
                  ativa={ativa}
                  onClick={() =>
                    set("culturas", ativa ? r.culturas!.filter((x) => x !== c) : [...(r.culturas ?? []), c])
                  }
                >
                  {c}
                </Opcao>
              );
            })}
          </div>
        ),
      },
      {
        titulo: "Qual o tamanho da área, mais ou menos?",
        ok: Boolean(r.area_faixa),
        corpo: (
          <div className="grid gap-3">
            {AREAS.map((a) => (
              <Opcao key={a.valor} ativa={r.area_faixa === a.valor} onClick={() => set("area_faixa", a.valor)}>
                {a.rotulo}
              </Opcao>
            ))}
          </div>
        ),
      },
      {
        titulo: "Práticas de manejo adotadas",
        sub: "Marque o que você já faz e desde quando. Se não faz nenhuma, é só seguir.",
        ok: true,
        corpo: (
          <div className="grid gap-3">
            {PRATICAS.map((p) => {
              const item = r.praticas[p];
              return (
                <div
                  key={p}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border px-4 py-3",
                    item.marcada ? "border-musgo bg-palha-50" : "border-areia bg-palha-50",
                  )}
                >
                  <label className="flex flex-1 items-center gap-3 text-[16px] font-medium text-tinta">
                    <input
                      type="checkbox"
                      className="size-6 accent-[#2e5e43]"
                      checked={item.marcada}
                      onChange={(e) =>
                        set("praticas", { ...r.praticas, [p]: { ...item, marcada: e.target.checked } })
                      }
                    />
                    {p}
                  </label>
                  <select
                    aria-label={`${p}: desde que ano`}
                    className="h-11 w-28 rounded-xl border border-areia bg-palha px-3 text-[15px] disabled:opacity-40"
                    disabled={!item.marcada}
                    value={item.desde}
                    onChange={(e) => set("praticas", { ...r.praticas, [p]: { ...item, desde: e.target.value } })}
                  >
                    <option value="">desde</option>
                    {ANOS.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        ),
      },
      {
        titulo: "Conte um pouco do histórico da área",
        sub: "Opcional. Desde quando é da família, o que mudou, se já foi pasto, mata ou lavoura.",
        ok: true,
        corpo: (
          <textarea
            className={cn(campo, "h-36 py-4")}
            maxLength={1000}
            placeholder="Ex.: era pasto degradado até 2014, aí começamos a integração com lavoura…"
            value={r.historico ?? ""}
            onChange={(e) => set("historico", e.target.value)}
          />
        ),
      },
      {
        titulo: "Você já tentou entender ou vender crédito de carbono?",
        ok: Boolean(r.carbono_antes),
        corpo: (
          <div className="grid gap-3">
            {CARBONO.map((c) => (
              <Opcao key={c.valor} ativa={r.carbono_antes === c.valor} onClick={() => set("carbono_antes", c.valor)}>
                {c.rotulo}
              </Opcao>
            ))}
          </div>
        ),
      },
      {
        titulo: "Já gastou com consultoria, certificação ou análise ambiental?",
        sub: "Mais ou menos, somando tudo.",
        ok: Boolean(r.gasto_consultoria),
        corpo: (
          <div className="grid gap-3">
            {GASTOS.map((g) => (
              <Opcao
                key={g.valor}
                ativa={r.gasto_consultoria === g.valor}
                onClick={() => set("gasto_consultoria", g.valor)}
              >
                {g.rotulo}
              </Opcao>
            ))}
          </div>
        ),
      },
      {
        titulo: "Você faz parte de alguma cooperativa ou sindicato rural?",
        ok: Boolean(r.cooperativa) && (r.cooperativa === "nao" || Boolean(r.apresentaria)),
        corpo: (
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Opcao ativa={r.cooperativa === "sim"} onClick={() => set("cooperativa", "sim")}>
                Sim
              </Opcao>
              <Opcao ativa={r.cooperativa === "nao"} onClick={() => set("cooperativa", "nao")}>
                Não
              </Opcao>
            </div>
            {r.cooperativa === "sim" && (
              <>
                <input
                  className={campo}
                  placeholder="Qual? (opcional)"
                  value={r.cooperativa_nome ?? ""}
                  onChange={(e) => set("cooperativa_nome", e.target.value)}
                />
                <p className="mt-2 text-[15px] font-semibold text-tinta">
                  Toparia nos apresentar a alguém de lá esta semana?
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {SIM_TALVEZ_NAO.map((o) => (
                    <Opcao key={o.valor} ativa={r.apresentaria === o.valor} onClick={() => set("apresentaria", o.valor)}>
                      {o.rotulo}
                    </Opcao>
                  ))}
                </div>
              </>
            )}
          </div>
        ),
      },
      {
        titulo: "Você usaria uma ferramenta assim?",
        sub: "Ela mostra o potencial ambiental da sua terra, o que falta comprovar e conecta você a empresas compradoras.",
        ok: Boolean(r.usaria) && Boolean(r.pagaria),
        corpo: (
          <div className="grid gap-3">
            <div className="grid grid-cols-3 gap-3">
              {SIM_TALVEZ_NAO.map((o) => (
                <Opcao key={o.valor} ativa={r.usaria === o.valor} onClick={() => set("usaria", o.valor)}>
                  {o.rotulo}
                </Opcao>
              ))}
            </div>
            <p className="mt-2 text-[15px] font-semibold text-tinta">E pagaria quanto por ela?</p>
            {PAGARIA.map((p) => (
              <Opcao key={p.valor} ativa={r.pagaria === p.valor} onClick={() => set("pagaria", p.valor)}>
                {p.rotulo}
              </Opcao>
            ))}
          </div>
        ),
      },
      {
        titulo: "Para fechar",
        sub: "Tudo opcional.",
        ok: true,
        corpo: (
          <div className="grid gap-3">
            <textarea
              className={cn(campo, "h-28 py-4")}
              maxLength={1000}
              placeholder="O que você acha? Daria certo no campo? O que faltou?"
              value={r.comentario ?? ""}
              onChange={(e) => set("comentario", e.target.value)}
            />
            <input
              className={campo}
              placeholder="WhatsApp, se quiser que a gente volte a falar"
              inputMode="tel"
              value={r.whatsapp ?? ""}
              onChange={(e) => set("whatsapp", e.target.value)}
            />
            <label className="flex items-start gap-3 rounded-2xl border border-areia bg-palha-50 p-5 text-[15px] text-tinta-soft">
              <input
                type="checkbox"
                className="mt-1 size-5 accent-[#2e5e43]"
                checked={r.autoriza_citar}
                onChange={(e) => set("autoriza_citar", e.target.checked)}
              />
              <span>
                Pode citar meu primeiro nome, cidade, tamanho da área e meu comentário na apresentação do VerdAgro.
                Sem sobrenome, contato ou mapa da propriedade.
              </span>
            </label>
          </div>
        ),
      },
    ],
    [r],
  );

  const atual = passos[passo];
  const ultimo = passo === passos.length - 1;

  function enviar() {
    setErro(null);
    iniciar(async () => {
      const praticas = Object.entries(r.praticas)
        .filter(([, v]) => v.marcada)
        .map(([pratica, v]) => ({
          pratica: pratica as (typeof PRATICAS)[number],
          desde: v.desde ? Number(v.desde) : null,
        }));
      const res = await enviarPesquisa({ ...r, praticas, consentimento: true });
      if (res.ok) setEnviado(true);
      else setErro(res.erro);
    });
  }

  if (enviado) {
    return (
      <div className="mt-10 rounded-3xl bg-mata-900 p-8 text-palha">
        <p className="eyebrow text-broto">Resposta salva</p>
        <h2 className="mt-3 font-display-soft text-4xl leading-tight">Obrigado! Isso ajuda muito.</h2>
        <p className="mt-4 text-palha/80">
          Se quiser ver a plataforma, crie uma conta e desenhe sua área no mapa. Leva poucos minutos.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/cadastro" className={buttonClasses({ size: "lg" })}>
            Criar minha conta <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="h-2 w-full overflow-hidden rounded-full bg-areia" aria-hidden>
        <div
          className="h-full rounded-full bg-musgo transition-all duration-500"
          style={{ width: `${((passo + 1) / passos.length) * 100}%` }}
        />
      </div>
      <p className="mt-3 text-sm text-tinta-soft">
        Passo {passo + 1} de {passos.length}
      </p>

      <section className="mt-6" aria-live="polite">
        <h1 className="font-display-soft text-3xl leading-tight text-mata-900 sm:text-4xl">{atual.titulo}</h1>
        {"sub" in atual && atual.sub && <p className="mt-3 text-[16px] text-tinta-soft">{atual.sub}</p>}
        <div className="mt-6">{atual.corpo}</div>
      </section>

      {erro && (
        <p role="alert" className="mt-4 text-[15px] font-medium text-erro">
          {erro}
        </p>
      )}

      <div className="sticky bottom-0 mt-8 flex gap-3 bg-gradient-to-t from-palha via-palha to-transparent pb-6 pt-4">
        {passo > 0 && (
          <button
            type="button"
            onClick={() => setPasso((p) => p - 1)}
            className={buttonClasses({ variant: "secondary", size: "lg" })}
            aria-label="Voltar"
          >
            <ArrowLeft size={18} />
          </button>
        )}
        {ultimo ? (
          <button
            type="button"
            onClick={enviar}
            disabled={pendente}
            className={buttonClasses({ size: "lg", className: "flex-1" })}
          >
            {pendente ? <Loader2 className="animate-spin" size={18} /> : null}
            Enviar respostas
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setPasso((p) => p + 1)}
            disabled={!atual.ok}
            className={buttonClasses({ size: "lg", className: "flex-1" })}
          >
            {passo === 0 ? "Começar" : "Continuar"} <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
