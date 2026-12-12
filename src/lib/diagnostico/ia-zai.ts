import "server-only";

import { z } from "zod";
import { diagnosticoSchema, type Diagnostico } from "./schema";
import { SYSTEM_PROMPT } from "./prompt";

/**
 * Provedor alternativo de IA: Z.AI (modelos GLM), pela API compatível com OpenAI.
 *
 * Mesmo guarda-corpo do Claude (docs/adr/0005-ia-saida-estruturada.md):
 * o modelo recebe o JSON Schema do diagnóstico, responde em JSON e a resposta
 * só é aceita se passar pelo schema Zod. O schema não tem campo de CO₂,
 * crédito, receita ou certificação, então isso nunca chega à tela.
 */

export const ZAI_BASE_URL_PADRAO = "https://api.z.ai/api/paas/v4";

const SCHEMA_JSON = JSON.stringify(z.toJSONSchema(diagnosticoSchema));

export const SYSTEM_PROMPT_ZAI = `${SYSTEM_PROMPT}

Formato da resposta: devolva SOMENTE um objeto JSON válido, sem texto antes ou depois, que siga exatamente este JSON Schema:
${SCHEMA_JSON}`;

/** Tira cercas de markdown (```json ... ```) que alguns modelos acrescentam. */
export function extrairJson(texto: string): unknown {
  const limpo = texto
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  return JSON.parse(limpo);
}

type RespostaChat = {
  model?: string;
  choices?: { message?: { content?: string | null }; finish_reason?: string }[];
};

export async function gerarDiagnosticoComZai(
  mensagem: string,
  { apiKey, model, baseUrl }: { apiKey: string; model: string; baseUrl: string },
  fetchImpl: typeof fetch = fetch,
): Promise<{ diagnostico: Diagnostico; modelo: string }> {
  const res = await fetchImpl(`${baseUrl.replace(/\/+$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT_ZAI },
        { role: "user", content: mensagem },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
      max_tokens: 8000,
    }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    // Não repassa o corpo do erro: pode conter detalhes internos do provedor.
    throw new Error(`Z.AI respondeu HTTP ${res.status}`);
  }

  const data = (await res.json()) as RespostaChat;
  const conteudo = data.choices?.[0]?.message?.content;
  if (!conteudo) {
    throw new Error("Z.AI não devolveu conteúdo");
  }

  let bruto: unknown;
  try {
    bruto = extrairJson(conteudo);
  } catch {
    throw new Error("Z.AI devolveu JSON inválido");
  }

  const parsed = diagnosticoSchema.safeParse(bruto);
  if (!parsed.success) {
    throw new Error("Z.AI devolveu diagnóstico fora do schema");
  }

  return { diagnostico: parsed.data, modelo: data.model ?? model };
}
