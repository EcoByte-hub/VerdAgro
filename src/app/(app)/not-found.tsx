import Link from "next/link";
import { ArrowRight, MapPinOff } from "lucide-react";
import { AvisoDePagina } from "@/components/app/aviso-de-pagina";
import { buttonClasses } from "@/components/ui/button";

/** notFound() dentro da área logada: o menu continua ali, só o conteúdo avisa. */
export default function NaoEncontradaNaArea() {
  return (
    <AvisoDePagina
      icone={MapPinOff}
      eyebrow="Não encontrado"
      titulo="Não encontramos o que você procurava"
      descricao="Pode ter sido removido, ou não estar disponível para a sua conta. Volte ao painel para continuar de onde parou."
      acoes={
        <Link href="/inicio" className={buttonClasses({})}>
          Ir para o painel <ArrowRight size={18} aria-hidden />
        </Link>
      }
    />
  );
}
