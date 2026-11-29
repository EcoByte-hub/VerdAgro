import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("rounded-[var(--radius-card)] border border-areia bg-palha-50 p-6", className)}
      {...props}
    />
  );
}

/** `as`: o nível certo depende de onde o card está (logo abaixo do h1 da página, use h2). */
export function CardTitle({
  as: Titulo = "h3",
  className,
  ...props
}: React.ComponentProps<"h3"> & { as?: "h2" | "h3" }) {
  return <Titulo className={cn("font-display-soft text-xl text-mata-900", className)} {...props} />;
}

export function CardEyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("eyebrow text-tinta-soft", className)} {...props} />;
}
