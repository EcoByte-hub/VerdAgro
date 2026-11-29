import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Página inteira de aviso (não encontrada, erro): o que houve e por onde seguir. */
export function AvisoDePagina({
  icone: Icone,
  tom = "neutro",
  eyebrow,
  titulo,
  descricao,
  acoes,
  children,
}: {
  icone: LucideIcon;
  /** erro usa o cerrado (atenção), sem o vermelho de alerta: nada foi perdido */
  tom?: "neutro" | "erro";
  eyebrow: string;
  titulo: string;
  descricao: React.ReactNode;
  acoes: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex max-w-2xl flex-col items-start gap-6 rounded-[var(--radius-card)] border border-areia bg-palha-50 p-8 sm:p-10">
      <span
        className={cn(
          "grid size-12 place-items-center rounded-full",
          tom === "erro" ? "bg-cerrado/15 text-cerrado" : "bg-broto/30 text-musgo",
        )}
      >
        <Icone size={22} aria-hidden />
      </span>
      <div>
        <p className="eyebrow text-musgo">{eyebrow}</p>
        <h1 className="mt-2 font-display-soft text-3xl text-mata-900 sm:text-4xl">{titulo}</h1>
        <p className="mt-3 max-w-xl text-tinta-soft">{descricao}</p>
      </div>
      <div className="flex flex-wrap gap-2">{acoes}</div>
      {children}
    </div>
  );
}
