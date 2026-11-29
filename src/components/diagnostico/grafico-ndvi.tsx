import type { SerieNdvi } from "@/lib/satelite/copernicus";
import { cn, formatNumber } from "@/lib/utils";

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const mesPorExtenso = (aaaaMm: string) =>
  new Date(Number(aaaaMm.slice(0, 4)), Number(aaaaMm.slice(5, 7)) - 1, 15).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

/**
 * Barras mensais de NDVI (0–1). Mês sem dado (nuvem) aparece tracejado.
 * As barras são só visuais: o leitor de tela recebe a mesma série como tabela.
 */
export function GraficoNdvi({ serie, animar = false }: { serie: SerieNdvi; animar?: boolean }) {
  const fonte = serie.fonte === "sentinel-2" ? "Sentinel-2 (Copernicus)" : "série demonstrativa";
  return (
    <figure>
      <div className="flex h-36 items-end gap-1.5" aria-hidden>
        {serie.meses.map((m, i) => {
          const mes = MESES[Number(m.mes.slice(5, 7)) - 1];
          return (
            <div key={m.mes} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              {m.media === null ? (
                <div
                  className="h-6 w-full rounded-md border border-dashed border-palha/40"
                  title={`${mes}: sem dado (nuvens)`}
                />
              ) : (
                <div
                  className={cn(
                    "w-full origin-bottom rounded-md bg-gradient-to-t from-musgo to-broto",
                    animar && "motion-safe:animate-crescer",
                  )}
                  style={{
                    height: `${Math.max(6, m.media * 100)}%`,
                    opacity: 0.45 + m.media * 0.55,
                    // cresce da esquerda para a direita, depois que o card já entrou
                    animationDelay: animar ? `${500 + i * 45}ms` : undefined,
                  }}
                  title={`${mes}: NDVI ${formatNumber(m.media, 2)}`}
                />
              )}
              <span className="font-mono text-[10px] text-palha/70 uppercase">{mes}</span>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-3 text-[11px] text-palha/70">NDVI médio mensal · {fonte}</figcaption>
      {/* sr-only no div, não na tabela: tabela ignora overflow e esticava a página no celular */}
      <div className="sr-only">
        <table>
          <caption>NDVI médio mensal dos últimos 12 meses, {fonte}</caption>
          <thead>
            <tr>
              <th scope="col">Mês</th>
              <th scope="col">NDVI médio</th>
            </tr>
          </thead>
          <tbody>
            {serie.meses.map((m) => (
              <tr key={m.mes}>
                <th scope="row">{mesPorExtenso(m.mes)}</th>
                <td>{m.media === null ? "sem dado (nuvens)" : formatNumber(m.media, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
