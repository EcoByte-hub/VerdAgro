import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { DIAGNOSTICO_DEMO } from "@/lib/demo/diagnostico-demo";
import { extrairJson, gerarDiagnosticoComZai, SYSTEM_PROMPT_ZAI } from "./ia-zai";

const opcoes = { apiKey: "chave-teste", model: "glm-4.6", baseUrl: "https://api.z.ai/api/paas/v4/" };

const respostaOk = (conteudo: string, status = 200) =>
  vi.fn(async () =>
    new Response(JSON.stringify({ model: "glm-4.6", choices: [{ message: { content: conteudo } }] }), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );

describe("Z.AI: diagnóstico", () => {
  it("aceita JSON válido no schema e devolve o modelo", async () => {
    const fetchMock = respostaOk(JSON.stringify(DIAGNOSTICO_DEMO));
    const r = await gerarDiagnosticoComZai("dados", opcoes, fetchMock as unknown as typeof fetch);
    expect(r.diagnostico).toEqual(DIAGNOSTICO_DEMO);
    expect(r.modelo).toBe("glm-4.6");

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.z.ai/api/paas/v4/chat/completions");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer chave-teste");
    const corpo = JSON.parse(String(init.body));
    expect(corpo.model).toBe("glm-4.6");
    expect(corpo.response_format).toEqual({ type: "json_object" });
  });

  it("aceita JSON dentro de cerca de markdown", async () => {
    const fetchMock = respostaOk("```json\n" + JSON.stringify(DIAGNOSTICO_DEMO) + "\n```");
    const r = await gerarDiagnosticoComZai("dados", opcoes, fetchMock as unknown as typeof fetch);
    expect(r.diagnostico.resumo).toBe(DIAGNOSTICO_DEMO.resumo);
  });

  it("recusa resposta fora do schema (guarda-corpo)", async () => {
    const fetchMock = respostaOk(JSON.stringify({ resumo: "Sua fazenda vale 500 créditos" }));
    await expect(
      gerarDiagnosticoComZai("dados", opcoes, fetchMock as unknown as typeof fetch),
    ).rejects.toThrow("fora do schema");
  });

  it("recusa JSON inválido", async () => {
    const fetchMock = respostaOk("não é json");
    await expect(
      gerarDiagnosticoComZai("dados", opcoes, fetchMock as unknown as typeof fetch),
    ).rejects.toThrow("JSON inválido");
  });

  it("não repassa o corpo de erro do provedor", async () => {
    const fetchMock = vi.fn(async () => new Response("detalhe interno com chave", { status: 401 }));
    await expect(
      gerarDiagnosticoComZai("dados", opcoes, fetchMock as unknown as typeof fetch),
    ).rejects.toThrow(/^Z\.AI respondeu HTTP 401$/);
  });

  it("o prompt carrega as regras do Claude e o JSON Schema, sem campo de carbono", () => {
    expect(SYSTEM_PROMPT_ZAI).toContain("Não estime toneladas de CO₂");
    expect(SYSTEM_PROMPT_ZAI).toContain('"pontosAComprovar"');
    expect(SYSTEM_PROMPT_ZAI).not.toMatch(/"(creditos|toneladas|receita)"/i);
  });

  it("extrairJson tira a cerca sem linguagem", () => {
    expect(extrairJson("```\n{\"a\":1}\n```")).toEqual({ a: 1 });
  });
});
