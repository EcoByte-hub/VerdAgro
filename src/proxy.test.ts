import { describe, expect, it } from "vitest";
// Os docs do Next 16 citam unstable_doesProxyMatch, mas esta versão só exporta o nome antigo
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import nextConfig from "../next.config";
import { config } from "./proxy";

const passaPeloProxy = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig, url });

describe("matcher do proxy", () => {
  it("não roda na landing nem no styleguide, que não usam sessão", () => {
    expect(passaPeloProxy("/")).toBe(false);
    expect(passaPeloProxy("/?_rsc=abc")).toBe(false);
    expect(passaPeloProxy("/styleguide")).toBe(false);
  });

  it("roda nas telas que dependem da sessão", () => {
    for (const url of [
      "/entrar",
      "/cadastro",
      "/inicio",
      "/produtor",
      "/produtor/projetos/123",
      "/empresa",
      "/marketplace",
      "/negociacoes/abc",
      "/admin",
    ]) {
      expect(passaPeloProxy(url), url).toBe(true);
    }
  });

  it("não confunde rotas que só começam com o mesmo nome", () => {
    expect(passaPeloProxy("/styleguide/outra")).toBe(true);
  });

  it("ignora arquivos estáticos e ícones", () => {
    for (const url of [
      "/_next/static/chunks/app.js",
      "/_next/image?url=x",
      "/icon.svg",
      "/apple-icon.png",
      "/opengraph-image.png",
      "/maplibre-gl-worker.mjs",
    ]) {
      expect(passaPeloProxy(url), url).toBe(false);
    }
  });
});
