import type { NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return atualizarSessao(request);
}

export const config = {
  // Ignora arquivos estáticos, imagens e as páginas públicas que não usam sessão: a landing (/,
  // por isso o ".+" no fim) e o /styleguide. Assim elas nunca esperam o Supabase responder.
  matcher: [
    "/((?!_next/static|_next/image|icon.svg|apple-icon.png|maplibre-gl-worker.mjs|robots\\.txt$|sitemap\\.xml$|llms\\.txt$|indexnow\\.txt$|manifest\\.webmanifest$|styleguide$|.*\\.(?:svg|png|jpg|jpeg|webp)$).+)",
  ],
};
