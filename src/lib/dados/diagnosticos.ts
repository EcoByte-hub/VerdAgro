import "server-only";

import { z } from "zod";
import type { Sessao } from "@/lib/auth/sessao";
import { resumirClima, type ResumoClimatico } from "@/lib/clima/nasa-power";
import { PROPRIEDADES_DEMO } from "@/lib/demo/catalogo";
import climaDemo from "@/lib/demo/dados/nasa-power-rio-verde-2024.json";
import { DIAGNOSTICO_DEMO } from "@/lib/demo/diagnostico-demo";
import { NDVI_DEMO } from "@/lib/demo/ndvi-demo";
import type { ResultadoDiagnostico } from "@/lib/diagnostico/gerar";
import { calcularIndicadores } from "@/lib/diagnostico/indicadores";
import { diagnosticoSalvoSchema } from "@/lib/diagnostico/schema";
import { centroide } from "@/lib/geo/poligono";
import type { SerieNdvi } from "@/lib/satelite/copernicus";
import { createClient } from "@/lib/supabase/server";

export type DiagnosticoSalvo = {
  /** null no modo demonstração, que não grava no banco. */
  criadoEm: string | null;
  resultado: Omit<ResultadoDiagnostico, "ndvi" | "clima"> & {
    ndvi: SerieNdvi | null;
    clima: ResumoClimatico | null;
  };
};

const numeroOpcional = z.number().nullable();
const ndviSchema = z.object({
  fonte: z.enum(["sentinel-2", "demo"]),
  inicio: z.string(),
  fim: z.string(),
  meses: z.array(
    z.object({
      mes: z.string(),
      media: numeroOpcional,
      minimo: numeroOpcional,
      maximo: numeroOpcional,
      p10: numeroOpcional,
      p90: numeroOpcional,
      cobertura: z.number(),
    }),
  ),
});
const climaSchema = z.object({
  fonte: z.enum(["nasa-power", "demo"]),
  ano: z.number(),
  latitude: z.number(),
  longitude: z.number(),
  temperaturaMediaAnual: numeroOpcional,
  precipitacaoAnual: numeroOpcional,
  mesesSecos: z.number(),
  meses: z.array(
    z.object({
      mes: z.string(),
      temperaturaMedia: numeroOpcional,
      temperaturaMax: numeroOpcional,
      temperaturaMin: numeroOpcional,
      precipitacao: numeroOpcional,
    }),
  ),
});
const registroSchema = z.object({
  created_at: z.iso.datetime({ offset: true }),
  ndvi: ndviSchema.nullable(),
  climate: climaSchema.nullable(),
  result: diagnosticoSalvoSchema,
  sources: z.object({
    ndvi: z.enum(["sentinel-2", "demo"]),
    clima: z.enum(["nasa-power", "demo"]),
    ia: z.enum(["zai", "claude", "demo"]),
  }),
  model: z.string().nullable(),
});

// ---------------------------------------------------------------------------
// Limites de uso: cada geração chama satélite, clima e IA (custo e cota externos)
// ---------------------------------------------------------------------------
export const INTERVALO_DIAGNOSTICO_MS = 2 * 60 * 1000;
export const LIMITE_DIAGNOSTICOS_24H = 70;
const JANELA_DIARIA_MS = 24 * 60 * 60 * 1000;

export const AVISO_INTERVALO_DIAGNOSTICO = "Aguarde alguns minutos antes de gerar de novo.";
export const AVISO_LIMITE_DIARIO_DIAGNOSTICO = `Você chegou ao limite de ${LIMITE_DIAGNOSTICOS_24H} diagnósticos em 24 horas. Tente de novo amanhã.`;

/**
 * Decide se dá para gerar outro diagnóstico agora, a partir dos diagnósticos recentes do
 * produtor (de todas as propriedades dele). Devolve a mensagem de bloqueio ou null.
 */
export function avaliarLimiteDiagnostico(
  recentes: { propriedadeId: string; criadoEm: string }[],
  propriedadeId: string,
  agora: number,
): string | null {
  const idades = recentes.map((d) => ({ ...d, idade: agora - Date.parse(d.criadoEm) }));
  // O teto diário vem antes: nesse caso esperar alguns minutos não adianta
  if (idades.filter((d) => d.idade < JANELA_DIARIA_MS).length >= LIMITE_DIAGNOSTICOS_24H)
    return AVISO_LIMITE_DIARIO_DIAGNOSTICO;
  if (idades.some((d) => d.propriedadeId === propriedadeId && d.idade < INTERVALO_DIAGNOSTICO_MS))
    return AVISO_INTERVALO_DIAGNOSTICO;
  return null;
}

/**
 * Confere os limites antes de chamar as integrações: um diagnóstico por propriedade a cada
 * 2 minutos e no máximo LIMITE_DIAGNOSTICOS_24H por produtor em 24 horas. O teto é alto de
 * propósito: na avaliação, várias pessoas podem usar a mesma conta. Lê com o cliente da sessão,
 * então o RLS só deixa contar os diagnósticos das propriedades do próprio produtor. O modo
 * demonstração não grava diagnósticos e fica sem limite.
 */
export async function verificarLimiteDiagnostico(
  sessao: Sessao,
  propriedadeId: string,
  agora = Date.now(),
): Promise<string | null> {
  if (sessao.modo === "demo") return null;

  const supabase = await createClient();
  // Os mais recentes primeiro: com o teto atingido, as linhas além dele não mudam a resposta
  const { data, error } = await supabase
    .from("diagnostics")
    .select("property_id, created_at, properties!inner(owner_id)")
    .eq("properties.owner_id", sessao.id)
    .gte("created_at", new Date(agora - JANELA_DIARIA_MS).toISOString())
    .order("created_at", { ascending: false })
    .limit(LIMITE_DIAGNOSTICOS_24H);
  if (error) throw error;

  return avaliarLimiteDiagnostico(
    data.map((d) => ({ propriedadeId: d.property_id, criadoEm: d.created_at })),
    propriedadeId,
    agora,
  );
}

/** Lê o snapshot salvo. Não chama as integrações que geram o diagnóstico. */
export async function obterUltimoDiagnostico(
  sessao: Sessao,
  propriedadeId: string,
): Promise<DiagnosticoSalvo | null> {
  if (sessao.papel !== "produtor") return null;
  if (sessao.modo === "demo") {
    const propriedade = PROPRIEDADES_DEMO.find((p) => p.id === propriedadeId && p.donoId === sessao.id);
    if (!propriedade) return null;
    const clima = {
      ...resumirClima(climaDemo, { ano: 2024, ...centroide(propriedade.poligono) }),
      fonte: "demo" as const,
    };
    return {
      criadoEm: null,
      resultado: {
        diagnostico: DIAGNOSTICO_DEMO,
        indicadores: calcularIndicadores(NDVI_DEMO, clima),
        ndvi: NDVI_DEMO,
        clima,
        origem: { ndvi: "demo", clima: "demo", ia: "demo" },
        modelo: null,
        falhas: [],
      },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("diagnostics")
    .select("id, created_at, ndvi, climate, result, sources, model, properties!inner(owner_id)")
    .eq("property_id", propriedadeId)
    .eq("properties.owner_id", sessao.id)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const r = registroSchema.parse(data);
  return {
    criadoEm: r.created_at,
    resultado: {
      diagnostico: r.result,
      indicadores: calcularIndicadores(r.ndvi, r.climate),
      ndvi: r.ndvi,
      clima: r.climate,
      origem: r.sources,
      modelo: r.model,
      // As falhas de integração não são persistidas; a origem é a registrada no snapshot.
      falhas: [],
    },
  };
}
