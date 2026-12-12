import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { obterProvaSocial } from "@/lib/pesquisa/estatisticas";
import { contar, descreverAutor, juntar, porcento } from "@/lib/pesquisa/prova-social";
import { Revelar as AnimatedContent } from "./revelar";

/**
 * Prova social com dados reais: números e depoimentos aprovados da pesquisa pública
 * (os mesmos de /pesquisa/painel). Sem Supabase ou com poucas respostas, a seção não aparece.
 */
export async function Validacao() {
  const p = await obterProvaSocial();
  if (!p) return null;

  const numeros = [
    { valor: p.usariam, de: p.total, texto: "responderam que usariam a ferramenta" },
    {
      valor: p.conhecemSemTentar,
      de: p.total,
      texto: "já ouviram falar de crédito de carbono, mas nunca tentaram entrar",
    },
    {
      valor: p.nuncaGastaram,
      de: p.total,
      texto: "nunca gastaram com consultoria, certificação ou análise ambiental",
    },
    ...(p.naCooperativa > 0
      ? [
          {
            valor: p.apresentariam,
            de: p.naCooperativa,
            texto: "dos ligados a cooperativa ou sindicato toparam nos apresentar a alguém de lá",
          },
        ]
      : []),
  ];

  const ultima = p.ultima
    ? new Date(p.ultima).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })
    : null;

  return (
    <section
      id="validacao"
      className="relative bg-areia/45 py-24 sm:py-28"
      aria-labelledby="validacao-titulo"
    >
      <div className="container-va">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <span className="eyebrow text-musgo">Validação com produtores</span>
            <h2 id="validacao-titulo" className="h-section mt-5 text-mata-900">
              O que o campo <em className="font-light text-musgo">respondeu</em>.
            </h2>
          </div>
          <p className="lead lg:pb-2">
            Fizemos uma pesquisa pública com produtores rurais, técnicos e cooperativas. Até agora,{" "}
            {contar(p.total, "pessoa", "pessoas")} de {contar(p.cidades, "cidade", "cidades")}
            {p.estados.length ? ` em ${juntar(p.estados)}` : ""} {p.total === 1 ? "respondeu" : "responderam"}
            . Os números abaixo saem direto das respostas, e o painel completo é aberto.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {numeros.map((d, i) => (
            <li key={d.texto} className="h-full">
              <AnimatedContent distance={40} delay={i * 0.08} className="h-full">
                <div className="flex h-full flex-col rounded-[1.25rem] border border-areia bg-palha-50 p-5 sm:p-6">
                  <p className="font-display text-4xl leading-none text-mata-900 sm:text-5xl">
                    {porcento(d.valor, d.de)}
                    <span className="ml-0.5 text-2xl text-tinta-soft sm:text-3xl">%</span>
                  </p>
                  <p className="mt-3 text-[13px] leading-snug text-tinta-soft sm:text-[15px]">{d.texto}</p>
                </div>
              </AnimatedContent>
            </li>
          ))}
        </ul>

        {p.citacoes.length > 0 && (
          <AnimatedContent distance={50} className="mt-4">
            <div className="grain relative overflow-hidden rounded-[var(--radius-card)] bg-mata-900 p-7 text-palha sm:p-9">
              <div className="flex items-center justify-between gap-4">
                <span className="eyebrow text-broto">Depoimentos</span>
                <span className="tag border border-palha/20 text-palha/70">Com autorização</span>
              </div>
              <ul className={`mt-6 grid gap-8 ${p.citacoes.length > 1 ? "lg:grid-cols-2" : ""}`}>
                {p.citacoes.map((c) => (
                  <li key={`${c.nome}-${c.comentario}`}>
                    <figure className="max-w-4xl">
                      <Quote size={22} strokeWidth={1.5} className="text-broto" aria-hidden />
                      <blockquote className="mt-3 font-display-soft text-2xl leading-snug sm:text-3xl">
                        “{c.comentario}”
                      </blockquote>
                      <figcaption className="mt-4 text-sm text-palha/70">{descreverAutor(c)}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
          </AnimatedContent>
        )}

        <p className="mt-6 text-xs text-tinta-soft">
          Números das respostas recebidas, sem amostragem estatística. Atualizados a cada hora
          {ultima ? `; última resposta em ${ultima}` : ""}.{" "}
          <Link
            href="/pesquisa/painel"
            className="inline-flex items-center gap-0.5 font-semibold text-musgo underline-offset-4 hover:underline"
          >
            Ver o painel completo
            <ArrowUpRight size={12} />
          </Link>
        </p>
      </div>
    </section>
  );
}
