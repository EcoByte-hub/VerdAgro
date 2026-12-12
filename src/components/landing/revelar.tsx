"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

type Props = {
  children?: ReactNode;
  /** Deslocamento inicial, em px. */
  distance?: number;
  /** Segundos. */
  delay?: number;
  duration?: number;
  scale?: number;
  className?: string;
  /** Aceito por compatibilidade com o AnimatedContent; a curva é fixa. */
  ease?: string;
};

/**
 * Entrada de bloco ao rolar a página, sem biblioteca de animação (IntersectionObserver + CSS).
 * O HTML do servidor sai visível: quem não roda JavaScript (buscadores, leitores) lê tudo.
 * Só o que está abaixo da dobra é escondido, já no cliente, para entrar quando aparecer.
 */
export function Revelar({ children, distance = 40, delay = 0, duration = 0.8, scale = 1, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    el.style.opacity = "0";
    el.style.transform = `translateY(${distance}px) scale(${scale})`;
    const io = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        const curva = `${duration}s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`;
        el.style.transition = `opacity ${curva}, transform ${curva}`;
        el.style.opacity = "1";
        el.style.transform = "none";
        io.disconnect();
      },
      { rootMargin: `0px 0px ${distance}px 0px`, threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [distance, delay, duration, scale]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
