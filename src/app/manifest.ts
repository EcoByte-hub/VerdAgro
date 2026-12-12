import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.nome,
    short_name: SITE.nome,
    description: SITE.descricao,
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#f3eee2",
    theme_color: "#0e2a1f",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
