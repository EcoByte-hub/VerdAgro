import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AcessoDemo } from "@/components/auth/acesso-demo";
import { FormEntrar } from "@/components/auth/form-entrar";
import { integrations } from "@/lib/env";

export const metadata: Metadata = {
  title: "Entrar na plataforma de diagnóstico ambiental",
  description: "Acesse o VerdAgro como produtor rural, empresa compradora ou administrador.",
  alternates: { canonical: "/entrar" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "VerdAgro",
    url: "/entrar",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
  },
};

export default function EntrarPage() {
  const demo = !integrations.supabase;

  return (
    <>
      <p className="eyebrow text-musgo">Bem-vindo de volta</p>
      <h1 className="mt-3 font-display-soft text-4xl text-mata-900">Entrar no VerdAgro</h1>

      {demo ? (
        <div className="mt-8 space-y-4">
          <AcessoDemo />
          <p className="text-xs text-tinta-soft">
            Supabase não configurado: o app está em modo demonstração. Veja o README para conectar o banco.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          <Suspense>
            <FormEntrar />
          </Suspense>
          <p className="text-sm text-tinta-soft">
            Ainda não tem conta?{" "}
            <Link href="/cadastro" className="font-semibold text-musgo underline-offset-4 hover:underline">
              Cadastre-se
            </Link>
          </p>
          {/* Contas do seed só na tela quando o time pede (MOSTRAR_USUARIOS_DEMO=1): senha pública
              em produção deixa qualquer pessoa entrar como produtor ou empresa. */}
          {process.env.MOSTRAR_USUARIOS_DEMO === "1" && (
            <p className="rounded-xl bg-areia/60 p-3 text-xs text-tinta-soft">
              Usuários de demonstração do seed: <code>produtor@demo.verdagro.app</code>,{" "}
              <code>empresa@demo.verdagro.app</code> · senha <code>verdagro-demo</code>
            </p>
          )}
        </div>
      )}
    </>
  );
}
