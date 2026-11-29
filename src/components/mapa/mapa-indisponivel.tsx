import { MapPinOff } from "lucide-react";
import type { PoligonoGeoJSON } from "@/lib/geo/poligono";
import { cn } from "@/lib/utils";

/**
 * No lugar do mapa quando ele não pode abrir (sem WebGL2). Se há um limite, mostra o
 * contorno em SVG: a pessoa ainda vê a forma da propriedade e o fluxo não trava.
 */
export function MapaIndisponivel({
  poligono,
  titulo,
  children,
  className,
}: {
  poligono?: PoligonoGeoJSON | null;
  titulo: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "superficie-escura relative flex min-h-[320px] flex-col items-center justify-center gap-5 overflow-hidden rounded-[var(--radius-card)] bg-mata-900 p-6 text-center text-palha",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-grid text-palha opacity-[0.05]" aria-hidden />
      {poligono ? (
        <Contorno poligono={poligono} />
      ) : (
        <span className="relative grid size-12 place-items-center rounded-full bg-mata-800 text-broto">
          <MapPinOff size={22} aria-hidden />
        </span>
      )}
      <div className="relative max-w-sm">
        <p className="font-semibold">{titulo}</p>
        <p className="mt-1 text-sm text-palha/80">{children}</p>
      </div>
    </div>
  );
}

/** Projeção simples: a longitude encolhe pelo cosseno da latitude (sem isso, o talhão "engorda"). */
function Contorno({ poligono }: { poligono: PoligonoGeoJSON }) {
  const anel = poligono.coordinates[0];
  const latMedia = anel.reduce((soma, p) => soma + p[1], 0) / anel.length;
  const k = Math.cos((latMedia * Math.PI) / 180);
  const xs = anel.map((p) => p[0] * k);
  const ys = anel.map((p) => -p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const escala = 100 / Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY, 1e-9);
  const largura = (Math.max(...xs) - minX) * escala;
  const altura = (Math.max(...ys) - minY) * escala;
  const pontos = anel
    .map((_, i) => `${((xs[i] - minX) * escala).toFixed(2)},${((ys[i] - minY) * escala).toFixed(2)}`)
    .join(" ");

  return (
    <svg
      viewBox={`-6 -6 ${largura + 12} ${altura + 12}`}
      className="relative h-36 w-full max-w-56 text-broto"
      aria-hidden
    >
      <polygon
        points={pontos}
        fill="currentColor"
        fillOpacity={0.18}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
