import { afterEach, describe, expect, it, vi } from "vitest";

async function carregar(vars: Record<string, string>) {
  vi.resetModules();
  for (const [nome, valor] of Object.entries(vars)) vi.stubEnv(nome, valor);
  return import("./env");
}

afterEach(() => vi.unstubAllEnvs());

describe("provedor de IA", () => {
  it("sem nenhuma chave, o diagnóstico fica no modo demonstração", async () => {
    const { integrations } = await carregar({ ZAI_API_KEY: "", ANTHROPIC_API_KEY: " " });
    expect(integrations.ia).toBe(false);
    expect(integrations.provedorIa).toBeNull();
  });

  it("com as duas chaves, a Z.AI tem preferência e usa o GLM-5.4 por padrão", async () => {
    const { env, integrations } = await carregar({
      ZAI_API_KEY: "zai",
      ZAI_MODEL: "",
      ANTHROPIC_API_KEY: "claude",
    });
    expect(integrations.ia).toBe(true);
    expect(integrations.provedorIa).toBe("zai");
    expect(env.zaiModel).toBe("glm-5.4");
  });

  it("só com a chave da Claude, usa a Claude", async () => {
    const { integrations } = await carregar({ ZAI_API_KEY: "", ANTHROPIC_API_KEY: "claude" });
    expect(integrations.provedorIa).toBe("claude");
  });

  it("aceita outro modelo da Z.AI por ZAI_MODEL", async () => {
    const { env } = await carregar({ ZAI_API_KEY: "zai", ZAI_MODEL: "glm-5.3" });
    expect(env.zaiModel).toBe("glm-5.3");
  });
});
