type Janela = {
  self: unknown;
  top: { location: { origin: string } } | null;
  location: { origin: string };
};

/**
 * true quando a página está dentro do iframe de outro site. Lá o navegador não guarda o cookie de
 * sessão (SameSite=Lax): o login aparece e se perde no clique seguinte. Ler a localização da janela
 * de cima só falha quando ela é de outra origem.
 */
export function emIframeDeOutroSite(janela: Janela): boolean {
  if (!janela.top || janela.top === janela.self) return false;
  try {
    return janela.top.location.origin !== janela.location.origin;
  } catch {
    return true;
  }
}
