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

/**
 * Textos do mapa em português: viram o title dos botões e o que o leitor de tela lê.
 * `titulo` nomeia a área do mapa (o canvas é uma região com esse rótulo).
 */
export const textosDoMapa = (titulo: string): Record<string, string> => ({
  "Map.Title": titulo,
  "NavigationControl.ZoomIn": "Aproximar",
  "NavigationControl.ZoomOut": "Afastar",
  "NavigationControl.ResetBearing": "Arraste para girar o mapa; clique para voltar ao norte",
  "AttributionControl.ToggleAttribution": "Mostrar créditos do mapa",
  "AttributionControl.MapFeedback": "Enviar comentário sobre o mapa",
  "CooperativeGesturesHandler.WindowsHelpText": "Use Ctrl + rolagem para aproximar o mapa",
  "CooperativeGesturesHandler.MacHelpText": "Use ⌘ + rolagem para aproximar o mapa",
  "CooperativeGesturesHandler.MobileHelpText": "Use dois dedos para mover o mapa",
});
