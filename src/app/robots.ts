import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Páginas públicas liberadas para buscadores e assistentes de IA; áreas logadas ficam de fora. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/entrar", "/cadastro", "/llms.txt"],
        disallow: [
          "/produtor",
          "/empresa",
          "/admin",
          "/marketplace",
          "/negociacoes",
          "/inicio",
          "/styleguide",
        ],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
