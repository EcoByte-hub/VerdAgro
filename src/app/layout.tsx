import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  // Só o eixo de tamanho óptico (o desenho de título). O eixo SOFT saiu para a fonte pesar menos.
  axes: ["opsz"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  // Fonte de detalhe (rótulos e números): não entra no carregamento inicial.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.nome,
  title: {
    default: SITE.titulo,
    template: "%s · VerdAgro",
  },
  description: SITE.descricao,
  authors: [{ name: `Equipe ${SITE.equipe}` }],
  creator: `Equipe ${SITE.equipe}`,
  category: "Agronegócio e meio ambiente",
  keywords: [
    "crédito de carbono",
    "agronegócio",
    "produtor rural",
    "diagnóstico ambiental",
    "Sentinel-2",
    "NDVI",
    "rastreabilidade",
    "cooperativa",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.nome,
  },
  // Tags de verificação do Google Search Console e do Bing Webmaster Tools (só saem se configuradas).
  verification: {
    // Token público da propriedade no Google Search Console (fica no HTML de qualquer forma).
    google: process.env.GOOGLE_SITE_VERIFICATION || "Wt5It4IGbKi4RHYU2lhdwRAjEZderhAPA6_8D1HhZjM",
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0e2a1f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${manrope.variable} ${jetbrains.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
