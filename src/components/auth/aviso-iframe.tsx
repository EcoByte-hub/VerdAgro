"use client";

import { ExternalLink } from "lucide-react";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { buttonClasses } from "@/components/ui/button";
import { emIframeDeOutroSite } from "./iframe";

const semInscricao = () => () => {};

/** Só dentro do iframe de outro site: explica que o login precisa de uma aba própria. */
export function AvisoIframe() {
  // false no servidor e na hidratação: as páginas de login e cadastro continuam estáticas
  const emIframe = useSyncExternalStore(
    semInscricao,
    () => emIframeDeOutroSite(window),
    () => false,
  );
  const caminho = usePathname();
  if (!emIframe) return null;

  return (
    <div className="mb-8 rounded-2xl border border-areia bg-palha p-4 text-sm">
      <p className="font-semibold text-mata-900">Aberto dentro de outra página</p>
      <p className="mt-1 text-tinta-soft">
        Aqui o navegador não guarda a sessão e o login se perde no primeiro clique. Para entrar, abra o
        VerdAgro em uma aba própria.
      </p>
      <a
        href={caminho}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses({ variant: "dark", size: "sm", className: "mt-3" })}
      >
        <ExternalLink size={14} aria-hidden /> Abrir em nova aba
      </a>
    </div>
  );
}
