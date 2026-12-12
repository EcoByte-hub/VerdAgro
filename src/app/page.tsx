import type { Metadata } from "next";
import { LandingShell } from "@/components/landing/shell";
import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { CarbonCredit } from "@/components/landing/carbon-credit";
import { Problem } from "@/components/landing/problem";
import { Solution } from "@/components/landing/solution";
import { Diagnostico } from "@/components/landing/diagnostico";
import { Traceability } from "@/components/landing/traceability";
import { Business } from "@/components/landing/business";
import { Validacao } from "@/components/landing/validacao";
import { CTA } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";
import { FAQ } from "@/components/landing/faq";
import { PERGUNTAS_FREQUENTES, SITE } from "@/lib/site";

const TITULO = SITE.titulo;
const DESCRICAO = SITE.descricao;

/** Dados estruturados (schema.org): só fatos que a própria página mostra. */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#organizacao`,
      name: SITE.nome,
      description: SITE.descricao,
      founder: { "@type": "Organization", name: `Equipe ${SITE.equipe}` },
      url: SITE.url,
      logo: `${SITE.url}/icon.svg`,
      sameAs: [SITE.repositorio],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#site`,
      name: SITE.nome,
      url: SITE.url,
      inLanguage: "pt-BR",
      publisher: { "@id": `${SITE.url}/#organizacao` },
    },
    {
      "@type": "SoftwareApplication",
      name: SITE.nome,
      url: SITE.url,
      description: SITE.descricao,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "pt-BR",
      publisher: { "@id": `${SITE.url}/#organizacao` },
    },
    {
      "@type": "FAQPage",
      mainEntity: PERGUNTAS_FREQUENTES.map((f) => ({
        "@type": "Question",
        name: f.pergunta,
        acceptedAnswer: { "@type": "Answer", text: f.resposta },
      })),
    },
  ],
};

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description: DESCRICAO,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "VerdAgro",
    url: "/",
    title: TITULO,
    description: DESCRICAO,
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRICAO,
  },
};

/** Landing page (vinda de EcoByte-hub/VerdAgroLP): apresenta o projeto e leva para a plataforma. */
export default function Home() {
  return (
    <LandingShell>
      <script
        type="application/ld+json"
        // JSON gerado no servidor a partir de constantes; "<" escapado para não fechar a tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main>
        <Hero />
        <CarbonCredit />
        <Problem />
        <Solution />
        <Diagnostico />
        <Traceability />
        <Business />
        <Validacao />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </LandingShell>
  );
}
