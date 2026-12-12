import type { Metadata } from "next";
import { LandingShell } from "@/components/landing/shell";
import { Styleguide } from "@/components/landing/styleguide";

export const metadata: Metadata = {
  title: "Styleguide Terra Viva",
  description: "Identidade visual do VerdAgro: logo, cores, tipografia, componentes, movimento e tom de voz.",
  robots: { index: false, follow: true },
};

export default function StyleguidePage() {
  return (
    <LandingShell>
      <Styleguide />
    </LandingShell>
  );
}
