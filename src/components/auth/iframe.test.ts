import { describe, expect, it } from "vitest";
import { emIframeDeOutroSite } from "./iframe";

const local = { origin: "https://verdagro.app" };

describe("página dentro do iframe de outro site", () => {
  it("não avisa fora de iframe", () => {
    const janela = { self: {}, top: null as never, location: local };
    janela.top = janela as never;
    expect(emIframeDeOutroSite(janela)).toBe(false);
  });

  it("não avisa em iframe do próprio site, onde a sessão funciona", () => {
    expect(emIframeDeOutroSite({ self: {}, top: { location: local }, location: local })).toBe(false);
  });

  it("avisa quando a janela de cima é de outra origem (ler a localização dela falha)", () => {
    const top = {
      get location(): { origin: string } {
        throw new DOMException("Blocked a frame with origin", "SecurityError");
      },
    };
    expect(emIframeDeOutroSite({ self: {}, top, location: local })).toBe(true);
  });
});
