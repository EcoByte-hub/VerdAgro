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
import { CTA } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";

const TITULO = "VerdAgro · Do campo ao crédito de carbono";

export const metadata: Metadata = {
  title: { absolute: TITULO },
  description:
    "Inteligência ambiental e marketplace que conecta produtores rurais a empresas compradoras de créditos de carbono, com IA, mapas e rastreabilidade. Projeto da equipe EcoByte para o HackBrasil.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "VerdAgro",
    title: TITULO,
    description:
      "Inteligência ambiental e marketplace que conecta produtores rurais a empresas compradoras de créditos de carbono. Um projeto EcoByte para o HackBrasil.",
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description:
      "Inteligência ambiental e marketplace que conecta produtores rurais a empresas compradoras de créditos de carbono.",
  },
};

/** Landing page (vinda de EcoByte-hub/VerdAgroLP): apresenta o projeto e leva para a plataforma. */
export default function Home() {
  return (
    <LandingShell>
      <Navbar />
      <main>
        <Hero />
        <CarbonCredit />
        <Problem />
        <Solution />
        <Diagnostico />
        <Traceability />
        <Business />
        <CTA />
      </main>
      <Footer />
    </LandingShell>
  );
}
