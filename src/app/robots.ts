import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Tudo liberado. As áreas logadas já redirecionam para /entrar sem sessão. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
