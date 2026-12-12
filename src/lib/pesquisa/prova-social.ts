import type { Citacao, Estatisticas } from "./estatisticas";
import { AREAS, rotulo } from "./opcoes";

/** Abaixo disso a seção não aparece: "1 de 1" não diz nada a quem lê. */
export const MINIMO_RESPOSTAS = 3;
/** Depoimentos mostrados na landing. */
export const MAXIMO_CITACOES = 3;

export type ProvaSocial = {
  total: number;
  cidades: number;
  /** UFs das respostas, da que tem mais respostas para a que tem menos. */
  estados: string[];
  usariam: number;
  conhecemSemTentar: number;
  nuncaGastaram: number;
  naCooperativa: number;
  apresentariam: number;
  /** Só depoimentos aprovados pela equipe e com autorização para citar (filtro da RPC). */
  citacoes: Citacao[];
  ultima: string | null;
};

const n = (c: Record<string, number> | null | undefined, chave: string) => c?.[chave] ?? 0;

/** Números da pesquisa que vão para a landing. Null quando não há o que mostrar. */
export function resumirProvaSocial(e: Estatisticas | null): ProvaSocial | null {
  if (!e || !(e.total >= MINIMO_RESPOSTAS)) return null;
  return {
    total: e.total,
    cidades: e.cidades ?? 0,
    estados: Object.entries(e.uf ?? {})
      .filter(([, q]) => q > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([uf]) => uf),
    usariam: n(e.usaria, "sim"),
    conhecemSemTentar: n(e.carbono_antes, "ouvi_nao_tentei"),
    nuncaGastaram: n(e.gasto_consultoria, "nunca"),
    naCooperativa: n(e.cooperativa, "sim"),
    apresentariam: n(e.apresentaria, "sim"),
    citacoes: (e.citacoes ?? []).filter((c) => c.comentario?.trim()).slice(0, MAXIMO_CITACOES),
    ultima: e.ultima ?? null,
  };
}

/** "Leonardo, Xanxerê/SC · Até 50 ha · Soja, Milho". */
export function descreverAutor(c: Citacao) {
  const local = c.cidade && c.uf ? `${c.cidade}/${c.uf}` : (c.cidade ?? c.uf);
  return [
    local ? `${c.nome}, ${local}` : c.nome,
    c.area ? rotulo(AREAS, c.area) : null,
    c.culturas?.length ? c.culturas.join(", ") : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** ["SC", "MG", "PR"] → "SC, MG e PR". */
export function juntar(itens: string[]) {
  if (itens.length <= 1) return itens.join("");
  return `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}`;
}

/** Porcentagem inteira: 4 de 5 → 80. Base zero → 0. */
export function porcento(parte: number, total: number) {
  return total > 0 ? Math.round((parte / total) * 100) : 0;
}

/** 1 → "1 cidade"; 4 → "4 cidades". */
export function contar(q: number, singular: string, plural: string) {
  return `${q} ${q === 1 ? singular : plural}`;
}
