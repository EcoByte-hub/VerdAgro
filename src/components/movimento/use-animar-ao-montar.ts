"use client";

import { useState, useSyncExternalStore } from "react";

const semAssinatura = () => () => {};

/**
 * Diz se vale animar a entrada deste componente.
 *
 * - true: ele apareceu já no navegador (diagnóstico recém-gerado, navegação dentro do app).
 * - false: veio pronto do servidor e está sendo hidratado. O conteúdo já está na tela;
 *   animar agora faria ele sumir e voltar (piscar) num simples recarregar da página.
 *
 * Na hidratação o React usa o valor "do servidor" (false); numa montagem nova, o do
 * navegador (true). O useState guarda o valor da primeira renderização.
 * Quem pede menos movimento é tratado à parte: no CSS (motion-safe:) e no Contador.
 */
export function useAnimarAoMontar() {
  const noNavegador = useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  );
  const [animar] = useState(noNavegador);
  return animar;
}

export const prefereMenosMovimento = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
