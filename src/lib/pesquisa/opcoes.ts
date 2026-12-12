/** Opções da pesquisa de validação (/pesquisa). Valores batem com os CHECKs do banco. */

export const PERFIS = [
  { valor: "produtor", rotulo: "Produtor rural" },
  { valor: "cooperativa", rotulo: "Cooperativa ou associação" },
  { valor: "tecnico", rotulo: "Técnico ou consultor do agro" },
  { valor: "outro", rotulo: "Outro" },
] as const;

export const CULTURAS = [
  "Soja",
  "Milho",
  "Café",
  "Cana-de-açúcar",
  "Gado de corte",
  "Gado de leite",
  "Feijão",
  "Arroz",
  "Trigo",
  "Algodão",
  "Hortaliças",
  "Frutas",
  "Eucalipto",
  "Outra",
] as const;

export const AREAS = [
  { valor: "ate50", rotulo: "Até 50 ha" },
  { valor: "50a200", rotulo: "50 a 200 ha" },
  { valor: "200a500", rotulo: "200 a 500 ha" },
  { valor: "500a1000", rotulo: "500 a 1.000 ha" },
  { valor: "mais1000", rotulo: "Mais de 1.000 ha" },
] as const;

export const PRATICAS = [
  "Plantio direto",
  "Rotação de culturas",
  "Recuperação de pastagens",
  "Culturas de cobertura",
  "Integração lavoura-pecuária",
  "Manejo do solo",
] as const;

export const CARBONO = [
  { valor: "nunca_ouvi", rotulo: "Nunca ouvi falar" },
  { valor: "ouvi_nao_tentei", rotulo: "Já ouvi falar, mas nunca tentei" },
  { valor: "ofereceram", rotulo: "Já me ofereceram" },
  { valor: "tentei_desisti", rotulo: "Já tentei e desisti" },
  { valor: "participo", rotulo: "Já participo de um programa" },
] as const;

export const GASTOS = [
  { valor: "nunca", rotulo: "Nunca gastei" },
  { valor: "ate1k", rotulo: "Até R$ 1 mil" },
  { valor: "1a5k", rotulo: "R$ 1 mil a 5 mil" },
  { valor: "5a20k", rotulo: "R$ 5 mil a 20 mil" },
  { valor: "mais20k", rotulo: "Mais de R$ 20 mil" },
] as const;

export const SIM_TALVEZ_NAO = [
  { valor: "sim", rotulo: "Sim" },
  { valor: "talvez", rotulo: "Talvez" },
  { valor: "nao", rotulo: "Não" },
] as const;

export const PAGARIA = [
  { valor: "gratis", rotulo: "Só se for grátis" },
  { valor: "ate50", rotulo: "Até R$ 50 por mês" },
  { valor: "50a150", rotulo: "R$ 50 a 150 por mês" },
  { valor: "mais150", rotulo: "Mais de R$ 150 por mês" },
  { valor: "percentual", rotulo: "Só uma parte do que eu ganhar com o crédito" },
] as const;

export const UFS = [
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO", "MA", "MG", "MS", "MT", "PA",
  "PB", "PE", "PI", "PR", "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO",
] as const;

/** Rótulo legível de um valor, para o painel. */
export function rotulo(lista: readonly { valor: string; rotulo: string }[], valor: string) {
  return lista.find((o) => o.valor === valor)?.rotulo ?? valor;
}
