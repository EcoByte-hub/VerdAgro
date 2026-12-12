/**
 * Arquivo de chave do IndexNow (Bing, Yandex e outros): prova que o site autorizou
 * os avisos de URL enviados por `npm run indexnow`. Sem a variável, não existe.
 */
export function GET() {
  const chave = process.env.INDEXNOW_KEY;
  if (!chave || !/^[A-Za-z0-9-]{8,128}$/.test(chave)) return new Response("Not found", { status: 404 });
  return new Response(chave, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
