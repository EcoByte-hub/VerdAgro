import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Buscadores tradicionais. */
const BUSCADORES = ["Googlebot", "Bingbot", "Applebot", "DuckDuckBot"];

/** Assistentes de IA que buscam e citam páginas ao responder perguntas. */
const ASSISTENTES_DE_IA = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "DuckAssistBot",
  "MistralAI-User",
];

/** Coleta para treinar modelos de IA. */
const TREINO_DE_IA = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "meta-externalagent",
  "Amazonbot",
  "cohere-ai",
];

/**
 * Política explícita: buscadores, assistentes e treino de IA podem ler todo o site público.
 * As áreas logadas já redirecionam para /entrar sem sessão; o resumo para IAs está em /llms.txt.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: BUSCADORES, allow: "/" },
      { userAgent: ASSISTENTES_DE_IA, allow: "/" },
      { userAgent: TREINO_DE_IA, allow: "/" },
      { userAgent: "*", allow: "/" },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
