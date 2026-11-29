"use client";

import "./globals.css";
import { useEffect } from "react";
import { buttonClasses } from "@/components/ui/button";

/**
 * Falha no próprio layout raiz (raro). Substitui o documento inteiro, então traz
 * <html>/<body> e o CSS; as fontes do layout não carregam aqui (cai nas do sistema).
 */
export default function ErroGeral({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen flex-col">
        <title>Erro · VerdAgro</title>
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-16">
          <p className="eyebrow text-musgo">VerdAgro</p>
          <h1 className="mt-4 font-display-soft text-4xl text-mata-900">A plataforma não abriu</h1>
          <p className="mt-3 text-tinta-soft">
            Algo falhou antes de a página carregar. Tente de novo em instantes.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => retry()} className={buttonClasses({})}>
              Tentar novamente
            </button>
            {/* <a> e não <Link>: o layout raiz falhou, recarregar o documento inteiro é o que recupera */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={buttonClasses({ variant: "ghost" })}>
              Página inicial
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
