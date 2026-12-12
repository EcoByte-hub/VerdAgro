import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Data da última mudança de conteúdo das páginas públicas (atualizar ao mudar o texto). */
const ATUALIZADO_EM = new Date("2026-12-12");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, lastModified: ATUALIZADO_EM, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/cadastro`, lastModified: ATUALIZADO_EM, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/entrar`, lastModified: ATUALIZADO_EM, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE.url}/pesquisa`, lastModified: ATUALIZADO_EM, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${SITE.url}/pesquisa/painel`,
      lastModified: ATUALIZADO_EM,
      changeFrequency: "daily",
      priority: 0.5,
    },
  ];
}
