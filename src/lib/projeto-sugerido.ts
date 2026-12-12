import { z } from "zod";
import { PRATICAS, type Oportunidade } from "@/lib/diagnostico/schema";

/**
 * Sugestão do diagnóstico para o cadastro do projeto.
 *
 * O botão "Criar projeto" de uma oportunidade guarda a sugestão no sessionStorage e
 * o formulário a lê ao abrir. Funciona também no modo demonstração, em que o
 * diagnóstico gerado não é salvo no banco. Nenhum texto longo vai pela URL.
 */

export const CHAVE_PROJETO_SUGERIDO = "verdagro:projeto-sugerido";

/** Limites dos campos do formulário (ver actions.ts de projetos/nova). */
const LIMITE = { titulo: 120, descricao: 2000, objetivo: 500, metodologia: 120 } as const;

type Pratica = (typeof PRATICAS)[number];

/**
 * Metodologia de referência por prática: tabela fixa, não vem da IA. A VM0042
 * (manejo agrícola aprimorado) é a referência que o diagnóstico já cita, nunca garantia.
 */
export const METODOLOGIA_REFERENCIA: Record<Pratica, string | null> = {
  plantio_direto: "Verra VM0042",
  rotacao_culturas: "Verra VM0042",
  recuperacao_pastagens: "Verra VM0042",
  culturas_cobertura: "Verra VM0042",
  integracao_lavoura_pecuaria: "Verra VM0042",
  manejo_solo: "Verra VM0042",
  outra: null,
};

const sugestaoSchema = z.object({
  propriedadeId: z.string().min(1),
  titulo: z.string().min(1),
  pratica: z.enum(PRATICAS),
  descricao: z.string().max(LIMITE.descricao).nullable(),
  objetivo: z.string().max(LIMITE.objetivo).nullable(),
  metodologia: z.string().max(LIMITE.metodologia).nullable(),
});

export type ProjetoSugerido = z.infer<typeof sugestaoSchema>;

const cortar = (texto: string | undefined, limite: number) => texto?.trim().slice(0, limite) || null;

/** Monta a sugestão a partir da oportunidade. Diagnósticos antigos não têm rascunho do projeto. */
export function sugestaoDaOportunidade(propriedadeId: string, o: Oportunidade): ProjetoSugerido {
  return {
    propriedadeId,
    // A página do formulário também corta o título da URL em 120 caracteres.
    titulo: o.titulo.slice(0, LIMITE.titulo),
    pratica: o.pratica,
    descricao: cortar(o.rascunhoProjeto?.descricao, LIMITE.descricao),
    objetivo: cortar(o.rascunhoProjeto?.objetivo, LIMITE.objetivo),
    metodologia: METODOLOGIA_REFERENCIA[o.pratica],
  };
}

export function guardarSugestao(sugestao: ProjetoSugerido) {
  try {
    sessionStorage.setItem(CHAVE_PROJETO_SUGERIDO, JSON.stringify(sugestao));
  } catch {
    // Armazenamento indisponível (modo privado, bloqueio): o formulário abre como antes.
  }
}

export function lerArmazenamento(): string | null {
  try {
    return sessionStorage.getItem(CHAVE_PROJETO_SUGERIDO);
  } catch {
    return null;
  }
}

/**
 * Lê a sugestão guardada (dado não confiável: valida o formato) e só a aceita se
 * for da mesma propriedade e do mesmo título que vieram na URL. Assim uma sugestão
 * antiga não aparece num formulário aberto por outro caminho.
 */
export function lerSugestao(
  bruto: string | null,
  inicial: { propriedadeId: string | null; titulo: string | null },
): ProjetoSugerido | null {
  if (!bruto || !inicial.propriedadeId || !inicial.titulo) return null;
  let dado: unknown;
  try {
    dado = JSON.parse(bruto);
  } catch {
    return null;
  }
  const r = sugestaoSchema.safeParse(dado);
  if (!r.success) return null;
  if (r.data.propriedadeId !== inicial.propriedadeId || r.data.titulo !== inicial.titulo) return null;
  return r.data;
}

/** A descrição aparece para as empresas no marketplace, que não veem o nome da propriedade. */
export const citaNome = (texto: string | null, nome: string | undefined) =>
  Boolean(texto && nome && texto.toLocaleLowerCase("pt-BR").includes(nome.toLocaleLowerCase("pt-BR")));
