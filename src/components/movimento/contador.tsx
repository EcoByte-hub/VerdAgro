"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { prefereMenosMovimento, useAnimarAoMontar } from "./use-animar-ao-montar";

/** Aproxima a curva --ease-brota (cubic-bezier(0.22, 1, 0.36, 1)): sai rápido e assenta devagar. */
const assentar = (t: number) => 1 - (1 - t) ** 5;

const formatos = new Map<number, Intl.NumberFormat>();
function formatar(n: number, casas: number) {
  let f = formatos.get(casas);
  if (!f) {
    f = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
    formatos.set(casas, f);
  }
  return f.format(n);
}

/**
 * Número que conta até o valor quando aparece na tela (o CountUp da landing, sem biblioteca).
 * - Leitor de tela: recebe só o valor final, uma vez (o número animado fica aria-hidden).
 * - Menos movimento, ou página que veio pronta do servidor: mostra o valor final direto.
 * - A largura do valor final fica reservada desde o início: o card não "pula" ao contar.
 */
export function Contador({
  valor,
  casas = 0,
  sufixo = "",
  duracao = 1400,
  atraso = 0,
  className,
}: {
  valor: number;
  /** casas decimais (fixas durante a contagem, para os dígitos não dançarem) */
  casas?: number;
  /** ex.: " mm", " ha" */
  sufixo?: string;
  duracao?: number;
  /** ms antes de começar, para encadear com a entrada dos cards */
  atraso?: number;
  className?: string;
}) {
  const animar = useAnimarAoMontar();
  const ref = useRef<HTMLSpanElement>(null);
  // Guarda o progresso (0 a 1), não o número: terminada a contagem, um valor novo aparece
  // direto. Só monta animando no navegador (animar = true), então ler matchMedia aqui é seguro.
  const [progresso, setProgresso] = useState(() => (animar && !prefereMenosMovimento() ? 0 : 1));
  // Conta uma vez só: o Next guarda páginas visitadas e, ao voltar, os effects rodam de novo
  const contou = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!animar || !el || contou.current || prefereMenosMovimento()) return;
    let quadro = 0;
    const contar = () => {
      contou.current = true;
      const inicio = performance.now() + atraso;
      const passo = (agora: number) => {
        const t = Math.min(1, Math.max(0, (agora - inicio) / duracao));
        setProgresso(t);
        if (t < 1) quadro = requestAnimationFrame(passo);
      };
      quadro = requestAnimationFrame(passo);
    };
    // Só começa quando aparece: fora da tela, contaria sem ninguém ver
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        contar();
      },
      { threshold: 0.4 },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(quadro);
      // Interrompida no meio (a página saiu de cena): na volta, mostra o valor final
      if (contou.current) setProgresso(1);
    };
  }, [animar, atraso, duracao]);

  const final = `${formatar(valor, casas)}${sufixo}`;
  const mostrado = progresso >= 1 ? final : `${formatar(valor * assentar(progresso), casas)}${sufixo}`;

  return (
    <span ref={ref} className={cn("inline-grid tabular-nums", className)}>
      {/* o valor final, invisível, reserva a largura; o animado fica por cima */}
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {final}
      </span>
      <span aria-hidden className="col-start-1 row-start-1">
        {mostrado}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
