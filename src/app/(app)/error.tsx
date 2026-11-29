"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CloudOff, RotateCcw } from "lucide-react";
import { AvisoDePagina } from "@/components/app/aviso-de-pagina";
import { Button, buttonClasses } from "@/components/ui/button";

/** Falha inesperada numa página da área logada. O menu continua no lugar (o layout não cai). */
export default function ErroNaArea({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Em produção, erros do servidor chegam só com um código (digest) para achar nos logs
  const codigo =
    error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <div role="alert">
      <AvisoDePagina
        icone={CloudOff}
        tom="erro"
        eyebrow="Algo deu errado"
        titulo="Não foi possível carregar esta página"
        descricao="Pode ter sido uma falha passageira de conexão ou do servidor. Tente de novo; se continuar, volte ao painel."
        acoes={
          <>
            <Button onClick={() => retry()}>
              <RotateCcw size={16} aria-hidden /> Tentar novamente
            </Button>
            <Link href="/inicio" className={buttonClasses({ variant: "secondary" })}>
              Ir para o painel
            </Link>
          </>
        }
      >
        {codigo && <p className="font-mono text-xs text-tinta-soft">Código do erro: {codigo}</p>}
      </AvisoDePagina>
    </div>
  );
}
