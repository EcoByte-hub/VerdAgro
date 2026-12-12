"use server";

import { revalidatePath } from "next/cache";
import { exigirPapel } from "@/lib/auth/sessao";
import {
  contarDiagnosticosDesde,
  obterPropriedade,
  obterUltimoDiagnostico,
  salvarDiagnostico,
} from "@/lib/dados";
import { gerarDiagnostico, type ResultadoDiagnostico } from "@/lib/diagnostico/gerar";

export type RespostaDiagnostico =
  { ok: true; resultado: ResultadoDiagnostico; criadoEm: string | null } | { ok: false; erro: string };

/** Intervalo mínimo entre dois diagnósticos novos da mesma propriedade. */
const INTERVALO_DIAGNOSTICO_MS = 60 * 60 * 1000;
/** Diagnósticos novos por produtor (somando as propriedades) na mesma janela. */
const MAX_DIAGNOSTICOS_POR_PRODUTOR = 3;
/**
 * Produtores com diagnóstico em andamento nesta instância: um por vez, mesmo em propriedades
 * diferentes, para que pedidos em paralelo não passem juntos pela contagem acima.
 * Limite: vale por instância do servidor; a cota atômica no banco é o próximo passo.
 */
const emAndamento = new Set<string>();

/** Gera (e salva) o Diagnóstico Inteligente de uma propriedade do produtor logado. */
export async function executarDiagnostico(propriedadeId: string): Promise<RespostaDiagnostico> {
  const sessao = await exigirPapel("produtor");
  const propriedade = await obterPropriedade(sessao, propriedadeId);
  if (!propriedade) return { ok: false, erro: "Propriedade não encontrada." };

  // Limite de uso: a IA e o satélite são pagos. Um diagnóstico por propriedade a cada
  // INTERVALO_DIAGNOSTICO_MS; dentro dessa janela, devolve o diagnóstico já salvo.
  if (sessao.modo !== "demo") {
    const ultimo = await obterUltimoDiagnostico(sessao, propriedade.id);
    const { ndvi, clima } = ultimo?.resultado ?? {};
    const recente = ultimo?.criadoEm && Date.now() - Date.parse(ultimo.criadoEm) < INTERVALO_DIAGNOSTICO_MS;
    if (ultimo && recente && ndvi && clima) {
      return { ok: true, resultado: { ...ultimo.resultado, ndvi, clima }, criadoEm: ultimo.criadoEm };
    }
    const desde = new Date(Date.now() - INTERVALO_DIAGNOSTICO_MS).toISOString();
    if ((await contarDiagnosticosDesde(sessao, desde)) >= MAX_DIAGNOSTICOS_POR_PRODUTOR) {
      return { ok: false, erro: "Limite de diagnósticos por hora atingido. Tente novamente mais tarde." };
    }
  }
  if (emAndamento.has(sessao.id)) {
    return { ok: false, erro: "Já existe um diagnóstico em andamento. Aguarde terminar." };
  }
  emAndamento.add(sessao.id);

  try {
    const resultado = await gerarDiagnostico(propriedade);
    if (resultado.falhas.length) console.warn("[diagnóstico] integrações em modo demo:", resultado.falhas);

    const criadoEm = await salvarDiagnostico(sessao, propriedade.id, {
      ndvi: resultado.ndvi,
      clima: resultado.clima,
      resultado: resultado.diagnostico,
      origem: resultado.origem,
      modelo: resultado.modelo,
    });
    revalidatePath(`/produtor/propriedades/${propriedade.id}`);
    return { ok: true, resultado, criadoEm };
  } catch (e) {
    console.error("[diagnóstico]", e);
    return { ok: false, erro: "Não foi possível gerar o diagnóstico agora. Tente novamente." };
  } finally {
    emAndamento.delete(sessao.id);
  }
}
