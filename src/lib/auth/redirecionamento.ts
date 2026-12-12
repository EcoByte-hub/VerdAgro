/**
 * Destino de retorno depois do login: só caminhos internos do próprio site.
 * Recusa "//dominio" e "/\dominio" (o navegador trata a barra invertida como
 * barra e sairia do site: redirecionamento aberto, CWE-601).
 */
export function destinoSeguro(voltar: string | undefined | null): string | null {
  if (!voltar) return null;
  if (!/^\/(?![\/\\])/.test(voltar)) return null;
  if (/[\u0000-\u001f\\]/.test(voltar)) return null;
  return voltar;
}
