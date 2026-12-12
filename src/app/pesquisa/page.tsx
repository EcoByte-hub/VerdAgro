import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { Questionario } from "./questionario";

export const metadata: Metadata = {
  title: "Pesquisa com produtores",
  description:
    "Pesquisa rápida do VerdAgro com produtores rurais e cooperativas: culturas, área, práticas de manejo e interesse no mercado de carbono.",
};

async function ComOrigem({ searchParams }: { searchParams: PageProps<"/pesquisa">["searchParams"] }) {
  const sp = await searchParams;
  const ref =
    typeof sp.ref === "string"
      ? sp.ref
          .toLowerCase()
          .normalize("NFD")
          .replace(/[^a-z0-9_-]/g, "")
          .slice(0, 40) || null
      : null;
  return <Questionario origem={ref} />;
}

export default function PesquisaPage({ searchParams }: PageProps<"/pesquisa">) {
  return (
    <main className="flex flex-1 flex-col bg-palha">
      <div className="mx-auto w-full max-w-xl flex-1 px-5 pt-6">
        <Logo />
        <Suspense>
          <ComOrigem searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
