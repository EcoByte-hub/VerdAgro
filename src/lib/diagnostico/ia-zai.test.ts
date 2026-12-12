import { afterEach, describe, expect, it, vi } from "vitest";
import { DIAGNOSTICO_DEMO } from "@/lib/demo/diagnostico-demo";

vi.mock("server-only", () => ({}));

import { DiagnosticoRecusadoError } from "./erros";
import { gerarDiagnosticoComZai, limparTexto, SYSTEM_PROMPT_ZAI, URL_ZAI } from "./ia-zai";

const CHAVE = "chave-de-teste.segredo-de-teste";
const opcoes = { apiKey: CHAVE, model: "glm-5.4", esperaMs: 0 };

const resposta = (content: string, finish_reason = "stop") =>
  new Response(
    JSON.stringify({
      model: "glm-5.4",
      choices: [{ finish_reason, message: { role: "assistant", content } }],
    }),
    { status: 200 },
  );
const erroHttp = (status: number, code: string, message: string) =>
  new Response(JSON.stringify({ error: { code, message } }), { status });

function simularFetch(...respostas: (Response | Error)[]) {
  const fn = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => {
    const r = respostas.shift();
    if (!r) throw new Error("chamada inesperada");
    if (r instanceof Error) throw r;
    return r;
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}
const corpo = (fn: ReturnType<typeof simularFetch>, i = 0) => JSON.parse(fn.mock.calls[i][1].body as string);

afterEach(() => vi.unstubAllGlobals());

describe("gerarDiagnosticoComZai", () => {
  it("envia o pedido em JSON mode, com o schema no system e a chave só no cabeçalho", async () => {
    const fetch = simularFetch(resposta(JSON.stringify(DIAGNOSTICO_DEMO)));
    const r = await gerarDiagnosticoComZai("Dados da propriedade", opcoes);

    expect(r).toEqual({ diagnostico: DIAGNOSTICO_DEMO, modelo: "glm-5.4" });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe(URL_ZAI);
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${CHAVE}`);
    const body = corpo(fetch);
    expect(body).toMatchObject({
      model: "glm-5.4",
      response_format: { type: "json_object" },
      reasoning_effort: "low",
      stream: false,
    });
    expect(body.messages).toEqual([
      { role: "system", content: SYSTEM_PROMPT_ZAI },
      { role: "user", content: "Dados da propriedade" },
    ]);
    expect(init.body).not.toContain(CHAVE);
    expect(SYSTEM_PROMPT_ZAI).toContain("Não estime toneladas de CO₂");
    expect(SYSTEM_PROMPT_ZAI).toContain('"pontosAComprovar"');
  });

  it("limpa cerca de código, Markdown, numeração, ponto final dos itens curtos e pontuação das frases", async () => {
    const sujo = {
      ...DIAGNOSTICO_DEMO,
      resumo: "**Boa base** de manejo.\n\nFalta comprovar o histórico.",
      pontosAComprovar: ["- Plantio direto desde 2018."],
      proximasEtapas: ["1. Anexar o recibo do CAR.", "2) Cadastrar o projeto."],
      praticasIdentificadas: [
        { pratica: "plantio_direto", evidencia: "informado pelo produtor", confianca: "media" },
      ],
      alertas: ["Dados de satélite são uma leitura inicial.", "falta o CAR"],
    };
    simularFetch(resposta("```json\n" + JSON.stringify(sujo) + "\n```"));
    const { diagnostico } = await gerarDiagnosticoComZai("x", opcoes);

    expect(diagnostico.resumo).toBe("Boa base de manejo. Falta comprovar o histórico.");
    expect(diagnostico.pontosAComprovar).toEqual(["Plantio direto desde 2018"]);
    expect(diagnostico.proximasEtapas).toEqual(["Anexar o recibo do CAR", "Cadastrar o projeto"]);
    // Só o texto livre muda; os valores fixos do schema ficam como vieram.
    expect(diagnostico.praticasIdentificadas).toEqual([
      { pratica: "plantio_direto", evidencia: "Informado pelo produtor.", confianca: "media" },
    ]);
    // Alertas são frases completas: terminam com ponto.
    expect(diagnostico.alertas).toEqual(["Dados de satélite são uma leitura inicial.", "Falta o CAR."]);
  });

  it("remove itens repetidos, que quebrariam as listas da tela", async () => {
    const [pratica] = DIAGNOSTICO_DEMO.praticasIdentificadas;
    simularFetch(
      resposta(
        JSON.stringify({
          ...DIAGNOSTICO_DEMO,
          praticasIdentificadas: [pratica, { ...pratica, evidencia: "repetida" }],
          proximasEtapas: ["Anexar o CAR", "anexar o CAR"],
        }),
      ),
    );
    const { diagnostico } = await gerarDiagnosticoComZai("x", opcoes);
    expect(diagnostico.praticasIdentificadas).toEqual([pratica]);
    expect(diagnostico.proximasEtapas).toEqual(["Anexar o CAR"]);
  });

  it("pede uma correção quando a resposta foge do schema", async () => {
    const fetch = simularFetch(resposta('{"resumo": "só isto"}'), resposta(JSON.stringify(DIAGNOSTICO_DEMO)));
    const r = await gerarDiagnosticoComZai("x", opcoes);

    expect(r.diagnostico).toEqual(DIAGNOSTICO_DEMO);
    expect(fetch).toHaveBeenCalledTimes(2);
    const mensagens = corpo(fetch, 1).messages;
    expect(mensagens).toHaveLength(4);
    expect(mensagens[2]).toEqual({ role: "assistant", content: '{"resumo": "só isto"}' });
    expect(mensagens[3].content).toContain("não seguiu o formato pedido");
    expect(mensagens[3].content).toContain("proximasEtapas");
  });

  it("pede correção quando falta o rascunho do projeto e formata o rascunho como frases", async () => {
    const semRascunho = {
      ...DIAGNOSTICO_DEMO,
      oportunidades: DIAGNOSTICO_DEMO.oportunidades.map(({ titulo, pratica, descricao, prioridade }) => ({
        titulo,
        pratica,
        descricao,
        prioridade,
      })),
    };
    const [primeira] = DIAGNOSTICO_DEMO.oportunidades;
    const comRascunhoSemPontuacao = {
      ...DIAGNOSTICO_DEMO,
      oportunidades: [
        {
          ...primeira,
          rascunhoProjeto: { descricao: "semear braquiária após o milho", objetivo: "cobrir o solo" },
        },
      ],
    };
    const fetch = simularFetch(
      resposta(JSON.stringify(semRascunho)),
      resposta(JSON.stringify(comRascunhoSemPontuacao)),
    );
    const { diagnostico } = await gerarDiagnosticoComZai("x", opcoes);

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(corpo(fetch, 1).messages[3].content).toContain("rascunhoProjeto");
    expect(diagnostico.oportunidades[0].rascunhoProjeto).toEqual({
      descricao: "Semear braquiária após o milho.",
      objetivo: "Cobrir o solo.",
    });
  });

  it("desiste depois de uma correção sem sucesso", async () => {
    const fetch = simularFetch(resposta("sem json"), resposta('{"resumo": 1}'));
    await expect(gerarDiagnosticoComZai("x", opcoes)).rejects.toThrow(/fora do formato após correção/);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("trata o filtro de conteúdo como recusa", async () => {
    simularFetch(resposta("", "sensitive"));
    await expect(gerarDiagnosticoComZai("x", opcoes)).rejects.toBeInstanceOf(DiagnosticoRecusadoError);
  });

  it("não aceita resposta cortada", async () => {
    simularFetch(resposta('{"resumo": "', "length"));
    await expect(gerarDiagnosticoComZai("x", opcoes)).rejects.toThrow(/incompleta \(finish_reason: length\)/);
  });

  it("chave recusada: não repete e não expõe a chave na mensagem", async () => {
    const fetch = simularFetch(erroHttp(401, "1000", `Authentication failed for ${CHAVE}`));
    const erro = await gerarDiagnosticoComZai("x", opcoes).catch((e: Error) => e);

    expect(fetch).toHaveBeenCalledTimes(1);
    expect((erro as Error).message).toMatch(/^Z\.AI recusou a chave \(401, código 1000\)/);
    expect((erro as Error).message).not.toContain(CHAVE);
    expect((erro as Error).message).toContain("[chave]");
  });

  it("repete uma vez em limite de uso, erro do servidor ou falha de rede", async () => {
    simularFetch(erroHttp(429, "1302", "Rate limit"), resposta(JSON.stringify(DIAGNOSTICO_DEMO)));
    await expect(gerarDiagnosticoComZai("x", opcoes)).resolves.toMatchObject({ modelo: "glm-5.4" });

    simularFetch(new TypeError("fetch failed"), resposta(JSON.stringify(DIAGNOSTICO_DEMO)));
    await expect(gerarDiagnosticoComZai("x", opcoes)).resolves.toMatchObject({ modelo: "glm-5.4" });

    const fetch = simularFetch(new Response("", { status: 502 }), new Response("", { status: 503 }));
    await expect(gerarDiagnosticoComZai("x", opcoes)).rejects.toThrow("Z.AI respondeu 503");
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe("limparTexto", () => {
  it("preserva números, siglas e pontuação do texto comum", () => {
    expect(limparTexto("NDVI de 0,81 em jun–set (Verra VM0042), 2018-2024.")).toBe(
      "NDVI de 0,81 em jun–set (Verra VM0042), 2018-2024.",
    );
  });

  it("tira negrito, código, títulos e marcadores de lista", () => {
    expect(limparTexto("## Resumo\n- **Plantio direto** e `rotação`")).toBe(
      "Resumo Plantio direto e rotação",
    );
  });
});
