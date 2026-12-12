import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import SplitText from "@/components/reactbits/split-text";
import ShinyText from "@/components/reactbits/shiny-text";
import RotatingText from "@/components/reactbits/rotating-text";
import Magnet from "@/components/reactbits/magnet";
import { HeroMap } from "./hero-map";

export function Hero() {
  return (
    <section id="topo" className="relative overflow-hidden pt-32 pb-24 sm:pt-40 lg:pb-32">
      {/* grade topográfica com fade */}
      <div
        className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_30%_20%,black,transparent_70%)] text-mata-900 opacity-[0.05]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-40 -right-40 size-[620px] rounded-full bg-broto/25 blur-[120px]"
        aria-hidden="true"
      />

      <div className="container-va relative grid items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-mata-900/10 bg-palha-50/70 py-1.5 pr-4 pl-1.5 backdrop-blur">
            <span className="rounded-full bg-mata-900 px-2.5 py-1 font-mono text-[10px] font-medium tracking-widest text-broto uppercase">
              HackBrasil
            </span>
            <ShinyText
              text="Economia Verde · AgTech + ClimateTech"
              color="#44524a"
              shineColor="#0e2a1f"
              speed={3}
              className="text-[13px] font-semibold"
            />
          </div>

          <h1 className="h-display mt-8 text-[clamp(3rem,7.4vw,6.25rem)] leading-[0.98] text-mata-900">
            <SplitText
              text="Do campo ao"
              tag="span"
              className="block! font-normal"
              textAlign="left"
              splitType="chars"
              delay={35}
              duration={1}
              trigger="load"
              mask
            />
            <SplitText
              text="crédito de carbono."
              tag="span"
              className="block! pb-[0.12em] font-light text-musgo italic"
              textAlign="left"
              splitType="words"
              delay={120}
              duration={1}
              trigger="load"
              mask
            />
          </h1>

          <p className="lead mt-8 max-w-xl">
            Inteligência ambiental e marketplace que conecta{" "}
            <RotatingText
              texts={["produtores rurais", "cooperativas", "empresas compradoras"]}
              highlight
              highlightColor="#0e2a1f"
              mainClassName="inline-flex! align-bottom font-semibold"
              elementLevelClassName="text-broto"
              staggerDuration={0.012}
              rotationInterval={2600}
              effect="slide"
            />{" "}
            ao mercado de carbono, com IA, mapas e rastreabilidade de ponta a ponta.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Magnet padding={60} magnetStrength={3}>
              <Link href="#diagnostico" className="btn-primary group">
                Ver o diagnóstico
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Magnet>
            <Link href="#solucao" className="btn-ghost text-mata-900">
              Como funciona <ArrowDownRight size={18} />
            </Link>
          </div>

          <dl className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-mata-900/10 pt-6">
            {[
              ["2", "públicos, um ecossistema"],
              ["6", "módulos integrados"],
              ["8", "estágios rastreados"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-4xl text-mata-900">{n}</dd>
                <dd className="mt-1 text-xs leading-snug text-tinta-soft">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="px-4 sm:px-10 lg:px-4">
          <HeroMap />
        </div>
      </div>
    </section>
  );
}
