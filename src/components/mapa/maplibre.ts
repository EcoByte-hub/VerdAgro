import * as maplibregl from "maplibre-gl";

// Worker servido de public/ (ver scripts/copiar-worker-maplibre.mjs)
if (typeof window !== "undefined") maplibregl.setWorkerUrl("/maplibre-gl-worker.mjs");

export { maplibregl };

/**
 * O MapLibre desenha com WebGL2. Sem ele (navegador antigo, aceleração desligada,
 * algumas máquinas virtuais), `new Map()` lança erro e derrubaria a página inteira.
 */
export function temWebgl2() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}
