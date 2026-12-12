import { describe, expect, it } from "vitest";
import { destinoSeguro } from "./redirecionamento";

describe("destinoSeguro", () => {
  it("aceita caminhos internos", () => {
    expect(destinoSeguro("/produtor")).toBe("/produtor");
    expect(destinoSeguro("/marketplace/abc?x=1")).toBe("/marketplace/abc?x=1");
  });

  it("recusa saída do site", () => {
    for (const v of [
      "//evil.com",
      "/\\evil.com",
      "/\\/evil.com",
      "https://evil.com",
      "evil.com",
      "/a\\b",
      "/\tevil",
      "",
    ]) {
      expect(destinoSeguro(v)).toBeNull();
    }
    expect(destinoSeguro(undefined)).toBeNull();
  });
});
