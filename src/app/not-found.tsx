import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonClasses } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página não encontrada" };

/** Endereço que não existe (fora da área logada): mesma cara da página inicial. */
export default function NaoEncontrada() {
  return (
    <main className="relative flex flex-1 flex-col overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-grid text-mata-900 opacity-[0.04]"
        aria-hidden
      />
      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-10">
        <Link href="/" aria-label="VerdAgro, página inicial" className="self-start">
          <Logo />
        </Link>
        <div className="flex flex-1 flex-col justify-center py-16">
          <p className="eyebrow text-musgo">Erro 404</p>
          <h1 className="mt-5 max-w-2xl font-display-soft text-5xl leading-[1.05] text-mata-900 sm:text-6xl">
            Este talhão não está <em className="font-light text-musgo">no mapa.</em>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-tinta-soft">
            O endereço pode ter mudado ou a página não existe mais. Volte ao painel para continuar de onde
            parou.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/inicio" className={buttonClasses({ size: "lg" })}>
              Ir para o painel <ArrowRight size={18} aria-hidden />
            </Link>
            <Link href="/" className={buttonClasses({ variant: "ghost", size: "lg" })}>
              Página inicial
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
