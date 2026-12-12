import type { NextConfig } from "next";

/**
 * Origem do Supabase configurado (http/https e o ws/wss do Realtime) quando ela não está em
 * *.supabase.co: deixa o `npm run build && npm start` funcionar com o Supabase local
 * (http://127.0.0.1:54321).
 */
function origensSupabase(): { http: string[]; realtime: string[] } {
  const nenhuma = { http: [], realtime: [] };
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!url) return nenhuma;
  try {
    const { origin, protocol, host, hostname } = new URL(url);
    if (hostname.endsWith(".supabase.co")) return nenhuma;
    return { http: [origin], realtime: [`${protocol === "https:" ? "wss" : "ws"}://${host}`] };
  } catch {
    return nenhuma;
  }
}

/**
 * Content-Security-Policy, só em produção: em desenvolvimento o React precisa de eval.
 * 'unsafe-inline' em script e estilo porque as páginas são estáticas (sem nonce por requisição).
 */
function politicaDeConteudo(): string {
  const supabase = origensSupabase();
  const diretivas = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'"],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://server.arcgisonline.com",
      "https://*.supabase.co",
      ...supabase.http,
    ],
    "connect-src": [
      "'self'",
      "https://*.supabase.co",
      "wss://*.supabase.co",
      "https://server.arcgisonline.com",
      "https://nominatim.openstreetmap.org",
      ...supabase.http,
      ...supabase.realtime,
    ],
    "worker-src": ["'self'", "blob:"],
    "font-src": ["'self'", "data:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    // Pode aparecer em iframe de qualquer site HTTPS (plataforma do hackathon, ferramentas de
    // avaliação). A sessão usa cookies SameSite=Lax, que o navegador não guarda nem envia dentro do
    // iframe de outro site: lá a área logada não se mantém, o que também protege de clickjacking.
    "frame-ancestors": ["'self'", "https:"],
  };
  return Object.entries(diretivas)
    .map(([nome, fontes]) => `${nome} ${[...new Set(fontes)].join(" ")}`)
    .join("; ");
}

const cabecalhosDeSeguranca = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Content-Security-Policy", value: politicaDeConteudo() }]
    : []),
];

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Sem inlineCss: com ele, ~97 KB de CSS vinham antes do <title> e dos metadados, e leitores que só
  // olham o começo do HTML (crawlers e avaliadores) não encontravam title, description nem JSON-LD.
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: cabecalhosDeSeguranca }];
  },
  // www.verdagro.app.br -> verdagro.app.br (301). O DNS aponta o www para o mesmo serviço, então o
  // redirecionamento é feito aqui e não depende de proxy da Cloudflare.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.verdagro.app.br" }],
        destination: "https://verdagro.app.br/:path*",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
