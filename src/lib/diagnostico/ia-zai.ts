import "server-only";

import { z } from "zod";
import { DiagnosticoRecusadoError } from "./erros";
import { SYSTEM_PROMPT } from "./prompt";
import { diagnosticoSchema, type DiagnosticoGerado } from "./schema";

/**
 * Diagnóstico pela Z.AI (GLM) na API de chat compatível com OpenAI.
 *
 * O JSON mode da Z.AI garante só um objeto JSON, não o formato: o JSON Schema
 * vai no prompt e a resposta é validada aqui pelo mesmo schema Zod da Claude.
 * A resposta do modelo é dado não confiável: nada chega à tela sem passar pelo schema.
 */

export const URL_ZAI = "https://api.z.ai/api/paas/v4/chat/completions";

/** O GLM-5.4 sempre raciocina; "low" | "high" | "max" controlam a profundidade (padrão da API: max). */
const ESFORCO_RACIOCINIO = "low";
/** Limite da saída, raciocínio incluído. */
const MAX_TOKENS = 32_000;
const TIMEOUT_MS = 120_000;
/** Repetições extras para 429, 5xx e falha de rede. */
const REPETICOES = 1;

const INSTRUCOES_FORMATO = `Formato da resposta:
- Responda somente com um objeto JSON válido, sem texto antes ou depois e sem cercas de código.
- Siga exatamente o JSON Schema abaixo e preencha todos os campos. Se não houver itens para uma lista, use [].
- Nos campos "pratica", "confianca" e "prioridade", use apenas os valores permitidos pelo schema.
- Os textos aparecem na tela como texto simples: não use Markdown (sem **, #, listas ou numeração dentro do texto).
- "resumo": de 2 a 4 frases. "proximasEtapas": ações curtas, uma por item, na ordem em que o produtor deve fazê-las.
- Itens curtos (títulos, documentos, pontos a comprovar e próximas etapas) não terminam com ponto final.
- Não repita itens: cada prática aparece uma vez em "praticasIdentificadas"; títulos e documentos não se repetem.
- A tela já mostra um aviso fixo de que o diagnóstico é preliminar, não é certificação e não estima carbono, créditos ou receita. Não repita esse aviso no resumo nem nos alertas; em "alertas", só riscos concretos desta propriedade.

JSON Schema:
${JSON.stringify(z.toJSONSchema(diagnosticoSchema))}`;

export const SYSTEM_PROMPT_ZAI = `${SYSTEM_PROMPT}\n\n${INSTRUCOES_FORMATO}`;

type Mensagem = { role: "system" | "user" | "assistant"; content: string };
type Opcoes = { apiKey: string; model: string; esperaMs?: number };

const respostaSchema = z.object({
  model: z.string().optional(),
  choices: z
    .array(
      z.object({
        finish_reason: z.string().nullish(),
        message: z.object({ content: z.string().nullish() }),
      }),
    )
    .min(1),
});

const erroSchema = z.object({
  error: z.object({ code: z.union([z.string(), z.number()]).optional(), message: z.string().optional() }),
});

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Mensagem de erro curta e sem segredos: nunca leva cabeçalhos, corpo enviado ou a chave. */
function descreverErro(status: number, corpo: string, apiKey: string): string {
  const erro = erroSchema.safeParse(
    (() => {
      try {
        return JSON.parse(corpo);
      } catch {
        return null;
      }
    })(),
  );
  const codigo = erro.success && erro.data.error.code !== undefined ? `, código ${erro.data.error.code}` : "";
  const detalhe = erro.success && erro.data.error.message ? `: ${erro.data.error.message}` : "";
  const base =
    status === 401 || status === 403
      ? `Z.AI recusou a chave (${status}${codigo})`
      : status === 429
        ? `Z.AI: limite de uso ou saldo insuficiente (429${codigo})`
        : `Z.AI respondeu ${status}${codigo}`;
  const texto = `${base}${detalhe}`;
  return (apiKey ? texto.replaceAll(apiKey, "[chave]") : texto).slice(0, 200);
}

/** Uma chamada ao chat completions, com uma repetição para falhas passageiras. */
async function chamar(mensagens: Mensagem[], { apiKey, model, esperaMs = 1_500 }: Opcoes) {
  for (let tentativa = 0; ; tentativa++) {
    const podeRepetir = tentativa < REPETICOES;
    let res: Response;
    try {
      res = await fetch(URL_ZAI, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Accept-Language": "en-US,en",
        },
        body: JSON.stringify({
          model,
          messages: mensagens,
          response_format: { type: "json_object" },
          reasoning_effort: ESFORCO_RACIOCINIO,
          max_tokens: MAX_TOKENS,
          stream: false,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (e) {
      const nome = (e as Error).name;
      if (nome === "TimeoutError") throw new Error(`Z.AI não respondeu em ${TIMEOUT_MS / 1000} s`);
      if (podeRepetir) {
        await esperar(esperaMs);
        continue;
      }
      const causa = (e as { cause?: { code?: string } }).cause?.code;
      throw new Error(`Z.AI: falha de rede (${causa ?? nome})`);
    }

    if (!res.ok) {
      const corpo = await res.text().catch(() => "");
      if (podeRepetir && (res.status === 429 || res.status >= 500)) {
        await esperar(esperaMs);
        continue;
      }
      throw new Error(descreverErro(res.status, corpo, apiKey));
    }

    const resposta = respostaSchema.safeParse(await res.json().catch(() => null));
    if (!resposta.success) throw new Error("Z.AI: resposta em formato inesperado");

    const [escolha] = resposta.data.choices;
    const motivo = escolha.finish_reason ?? "desconhecido";
    if (motivo === "sensitive") {
      throw new DiagnosticoRecusadoError("O filtro de conteúdo da Z.AI bloqueou o diagnóstico");
    }
    if (motivo === "network_error" && podeRepetir) {
      await esperar(esperaMs);
      continue;
    }
    if (motivo !== "stop") throw new Error(`Z.AI: resposta incompleta (finish_reason: ${motivo})`);

    const conteudo = escolha.message.content?.trim();
    if (!conteudo) throw new Error("Z.AI: resposta vazia");
    return { conteudo, modelo: resposta.data.model ?? model };
  }
}

/** Tira Markdown que o modelo às vezes coloca mesmo pedindo texto simples. */
export function limparTexto(texto: string): string {
  return texto
    .replace(/\*\*([\s\S]+?)\*\*/g, "$1")
    .replace(/__([\s\S]+?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, "")
    .replace(/^[ \t]*(?:[-*•]|\d{1,2}[.)])[ \t]+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

function limparStrings(valor: unknown): unknown {
  if (typeof valor === "string") return limparTexto(valor);
  if (Array.isArray(valor)) return valor.map(limparStrings);
  if (valor && typeof valor === "object") {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, limparStrings(v)]));
  }
  return valor;
}

const unicos = <T>(itens: T[], chave: (item: T) => string) => {
  const vistos = new Set<string>();
  return itens.filter((item) => {
    const k = chave(item).toLocaleLowerCase("pt-BR");
    if (!k || vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
};

const maiuscula = (s: string) => s.charAt(0).toLocaleUpperCase("pt-BR") + s.slice(1);
/** Textos livres, como no diagnóstico demonstrativo: maiúscula no início e pontuação no fim. */
const frase = (s: string) => maiuscula(/[.!?…:)]$/.test(s) ? s : `${s}.`);
/** Itens curtos aparecem como título na tela: maiúscula no início e sem ponto final. */
const curto = (s: string) => maiuscula(s.replace(/(?<!\.)\.$/, ""));
const mesmo = (s: string) => s;

/**
 * Ajustes para a tela, depois do schema (os campos de valor fixo não são tocados):
 * itens repetidos quebrariam as chaves das listas e não acrescentam nada.
 */
function ajustarParaTela(d: DiagnosticoGerado): DiagnosticoGerado {
  return {
    resumo: frase(d.resumo),
    leituraIndicadores: unicos(
      d.leituraIndicadores.map((x) => ({ indicador: curto(x.indicador), leitura: frase(x.leitura) })),
      (x) => x.indicador,
    ),
    praticasIdentificadas: unicos(
      d.praticasIdentificadas.map((x) => ({ ...x, evidencia: frase(x.evidencia) })),
      (x) => x.pratica,
    ),
    oportunidades: unicos(
      d.oportunidades.map((x) => ({
        ...x,
        titulo: curto(x.titulo),
        descricao: frase(x.descricao),
        rascunhoProjeto: {
          descricao: frase(x.rascunhoProjeto.descricao),
          objetivo: frase(x.rascunhoProjeto.objetivo),
        },
      })),
      (x) => x.titulo,
    ),
    pontosAComprovar: unicos(d.pontosAComprovar.map(curto), mesmo),
    documentosNecessarios: unicos(
      d.documentosNecessarios.map((x) => ({ documento: curto(x.documento), motivo: frase(x.motivo) })),
      (x) => x.documento,
    ),
    proximasEtapas: unicos(d.proximasEtapas.map(curto), mesmo),
    alertas: unicos(d.alertas.map(frase), mesmo),
  };
}

/** Extrai o objeto JSON do texto, aceitando cercas ``` por precaução. */
function extrairJson(conteudo: string): unknown {
  const semCerca = conteudo.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const inicio = semCerca.indexOf("{");
  const fim = semCerca.lastIndexOf("}");
  if (inicio === -1 || fim < inicio) throw new Error("nenhum objeto JSON na resposta");
  return JSON.parse(semCerca.slice(inicio, fim + 1));
}

type Interpretacao = { ok: true; diagnostico: DiagnosticoGerado } | { ok: false; erro: string };

export function interpretarResposta(conteudo: string): Interpretacao {
  let bruto: unknown;
  try {
    bruto = extrairJson(conteudo);
  } catch (e) {
    return { ok: false, erro: `JSON inválido (${(e as Error).message})` };
  }
  const r = diagnosticoSchema.safeParse(limparStrings(bruto));
  if (!r.success) return { ok: false, erro: z.prettifyError(r.error).slice(0, 1_500) };
  return { ok: true, diagnostico: ajustarParaTela(r.data) };
}

/**
 * Gera o diagnóstico com o GLM. Se a resposta não seguir o schema, pede uma
 * correção uma única vez; se falhar de novo, o orquestrador cai no modo demonstração.
 */
export async function gerarDiagnosticoComZai(
  mensagem: string,
  opcoes: Opcoes,
): Promise<{ diagnostico: DiagnosticoGerado; modelo: string }> {
  const mensagens: Mensagem[] = [
    { role: "system", content: SYSTEM_PROMPT_ZAI },
    { role: "user", content: mensagem },
  ];

  const primeira = await chamar(mensagens, opcoes);
  const r1 = interpretarResposta(primeira.conteudo);
  if (r1.ok) return { diagnostico: r1.diagnostico, modelo: primeira.modelo };

  const segunda = await chamar(
    [
      ...mensagens,
      { role: "assistant", content: primeira.conteudo },
      {
        role: "user",
        content: `A resposta anterior não seguiu o formato pedido:\n${r1.erro}\n\nEnvie de novo o objeto JSON completo e corrigido, seguindo o JSON Schema.`,
      },
    ],
    opcoes,
  );
  const r2 = interpretarResposta(segunda.conteudo);
  if (r2.ok) return { diagnostico: r2.diagnostico, modelo: segunda.modelo };
  throw new Error(`Z.AI: diagnóstico fora do formato após correção (${r2.erro.slice(0, 120)})`);
}
