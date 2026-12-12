import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import ShinyText from "@/components/reactbits/shiny-text";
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
            {/* Texto real no HTML do servidor: buscadores e leitores sem JavaScript leem o título.
                A entrada é só CSS (transform), o texto nunca fica oculto. */}
            <span className="block overflow-hidden">
              <span className="block font-normal motion-safe:animate-subir">Do campo ao</span>
            </span>{" "}
            <span className="block overflow-hidden pb-[0.12em]">
              <span className="block font-light text-musgo italic [animation-delay:120ms] motion-safe:animate-subir">
                crédito de carbono.
              </span>
            </span>
          </h1>

          <p className="lead mt-8 max-w-xl">
            O VerdAgro é uma plataforma de inteligência ambiental e vitrine de projetos de carbono que conecta{" "}
            <strong className="rounded-md bg-mata-900 px-1.5 font-semibold text-broto">
              produtores rurais e cooperativas
            </strong>{" "}
            a empresas compradoras, com IA, mapas e rastreabilidade de ponta a ponta. Para o pequeno produtor,
            é o primeiro passo para transformar o manejo que ele já faz numa nova fonte de renda, sem pagar
            para entrar.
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

          <ul className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-mata-900/10 pt-6">
            {[
              ["2", "públicos, um ecossistema"],
              ["6", "módulos integrados"],
              ["8", "estágios rastreados"],
            ].map(([n, l]) => (
              <li key={l}>
                <span className="block font-display text-4xl text-mata-900">{n}</span>{" "}
                <span className="mt-1 block text-xs leading-snug text-tinta-soft">{l}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="px-4 sm:px-10 lg:px-4">
          <HeroMap />
        </div>
      </div>
    </section>
  );
}
