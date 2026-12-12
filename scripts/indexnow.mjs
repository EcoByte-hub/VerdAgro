/**
 * Avisa os buscadores do IndexNow (Bing e outros) que as páginas públicas mudaram.
 * Rodar depois do deploy:  INDEXNOW_KEY=... NEXT_PUBLIC_SITE_URL=https://... npm run indexnow
 * O Google não usa IndexNow: para ele valem o sitemap e a inspeção de URL no Search Console.
 */
const chave = process.env.INDEXNOW_KEY;
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
if (!chave || !/^[A-Za-z0-9-]{8,128}$/.test(chave))
  throw new Error("Defina INDEXNOW_KEY (8 a 128 letras, números ou hífen).");
if (!site.startsWith("https://")) throw new Error("Defina NEXT_PUBLIC_SITE_URL com https://");

const urls = ["/", "/cadastro", "/entrar", "/llms.txt"].map((p) => `${site}${p}`);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(site).host,
    key: chave,
    keyLocation: `${site}/indexnow.txt`,
    urlList: urls,
  }),
});
console.log(`IndexNow respondeu ${res.status} para ${urls.length} URLs`);
if (!res.ok) process.exitCode = 1;
