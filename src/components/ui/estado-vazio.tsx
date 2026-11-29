import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Estado vazio: diz o que ainda não existe e qual é o próximo passo, em vez de só
 * "nenhum item". O contorno tracejado é o mesmo do styleguide para o que ainda vai existir.
 */
export function EstadoVazio({
  icone: Icone,
  titulo,
  descricao,
  acao,
  className,
}: {
  icone: LucideIcon;
  titulo: string;
  descricao?: React.ReactNode;
  /** botão ou link do próximo passo */
  acao?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-argila/70 bg-palha-50/60 px-6 py-10 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-broto/30 text-musgo">
        <Icone size={22} aria-hidden />
      </span>
      <p className="mt-4 font-display-soft text-xl text-mata-900">{titulo}</p>
      {descricao && <p className="mt-1.5 max-w-md text-sm text-tinta-soft">{descricao}</p>}
      {acao && <div className="mt-5 flex flex-wrap justify-center gap-2">{acao}</div>}
    </div>
  );
}
