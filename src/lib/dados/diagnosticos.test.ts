import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Sessao } from "@/lib/auth/sessao";
import { resumirClima } from "@/lib/clima/nasa-power";
import climaDemo from "@/lib/demo/dados/nasa-power-rio-verde-2024.json";
import { DIAGNOSTICO_DEMO } from "@/lib/demo/diagnostico-demo";
import { FAZENDA_BOA_VISTA } from "@/lib/demo/fazenda-boa-vista";
import { NDVI_DEMO } from "@/lib/demo/ndvi-demo";
import { USUARIOS_DEMO } from "@/lib/demo/usuarios";
import { calcularIndicadores } from "@/lib/diagnostico/indicadores";

vi.mock("server-only", () => ({}));
const { createClient, consulta } = vi.hoisted(() => ({
  createClient: vi.fn(),
  consulta: {
    from: vi.fn(),
    select: vi.fn(),
    eq: vi.fn(),
    gte: vi.fn(),
    order: vi.fn(),
    limit: vi.fn(),
    maybeSingle: vi.fn(),
    insert: vi.fn(),
    single: vi.fn(),
  },
}));
vi.mock("@/lib/supabase/server", () => ({ createClient }));

import {
  AVISO_INTERVALO_DIAGNOSTICO,
  AVISO_LIMITE_DIARIO_DIAGNOSTICO,
  avaliarLimiteDiagnostico,
  LIMITE_DIAGNOSTICOS_24H,
  obterUltimoDiagnostico,
  verificarLimiteDiagnostico,
} from "./diagnosticos";
import { salvarDiagnostico } from "./index";

const produtor: Sessao = { modo: "supabase", papel: "produtor", ...USUARIOS_DEMO.produtor };
const propriedadeId = FAZENDA_BOA_VISTA.id;
const clima = resumirClima(climaDemo, { ano: 2024, latitude: -17.9545, longitude: -50.9915 });
const registro = {
  id: "diagnostico-salvo",
  created_at: "2026-11-20T10:05:00+00:00",
  ndvi: { ...NDVI_DEMO, fonte: "sentinel-2" },
  climate: clima,
  result: { ...DIAGNOSTICO_DEMO, resumo: "Resumo persistido, sem gerar novamente." },
  sources: { ndvi: "sentinel-2", clima: "nasa-power", ia: "claude" },
  model: "modelo-persistido",
};

beforeEach(() => {
  vi.clearAllMocks();
  for (const metodo of ["from", "select", "eq", "gte", "order", "limit", "insert"] as const) {
    consulta[metodo].mockReturnValue(consulta);
  }
  consulta.maybeSingle.mockResolvedValue({ data: registro, error: null });
  consulta.single.mockResolvedValue({ data: { created_at: registro.created_at }, error: null });
  createClient.mockResolvedValue(consulta);
  vi.stubGlobal(
    "fetch",
    vi.fn(() => {
      throw new Error("Leitura não deve chamar integrações");
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("último diagnóstico salvo", () => {
  it("mapeia o registro e recalcula indicadores apenas com os dados persistidos", async () => {
    const salvo = await obterUltimoDiagnostico(produtor, propriedadeId);
    expect(salvo).toEqual({
      criadoEm: registro.created_at,
      resultado: {
        diagnostico: registro.result,
        indicadores: calcularIndicadores({ ...NDVI_DEMO, fonte: "sentinel-2" }, clima),
        ndvi: registro.ndvi,
        clima: registro.climate,
        origem: registro.sources,
        modelo: registro.model,
        falhas: [],
      },
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("lê de volta um diagnóstico gerado pela Z.AI (GLM)", async () => {
    consulta.maybeSingle.mockResolvedValue({
      data: { ...registro, sources: { ...registro.sources, ia: "zai" }, model: "glm-5.4" },
      error: null,
    });
    const salvo = await obterUltimoDiagnostico(produtor, propriedadeId);
    expect(salvo?.resultado.origem.ia).toBe("zai");
    expect(salvo?.resultado.modelo).toBe("glm-5.4");
  });

  it("lê diagnósticos salvos antes do rascunho do projeto", async () => {
    const oportunidades = DIAGNOSTICO_DEMO.oportunidades.map(
      ({ titulo, pratica, descricao, prioridade }) => ({ titulo, pratica, descricao, prioridade }),
    );
    consulta.maybeSingle.mockResolvedValue({
      data: { ...registro, result: { ...registro.result, oportunidades } },
      error: null,
    });
    const salvo = await obterUltimoDiagnostico(produtor, propriedadeId);
    expect(salvo?.resultado.diagnostico.oportunidades).toEqual(oportunidades);
  });

  it("busca somente o registro mais recente da propriedade do produtor", async () => {
    await obterUltimoDiagnostico(produtor, propriedadeId);
    expect(consulta.from).toHaveBeenCalledWith("diagnostics");
    expect(consulta.eq.mock.calls).toEqual([
      ["property_id", propriedadeId],
      ["properties.owner_id", produtor.id],
    ]);
    expect(consulta.select).toHaveBeenCalledWith(expect.stringContaining("properties!inner(owner_id)"));
    expect(consulta.order.mock.calls).toEqual([
      ["created_at", { ascending: false }],
      ["id", { ascending: false }],
    ]);
    expect(consulta.limit).toHaveBeenCalledWith(1);
  });

  it("retorna null se ainda não existe diagnóstico ou o RLS não libera a propriedade", async () => {
    consulta.maybeSingle.mockResolvedValue({ data: null, error: null });
    expect(await obterUltimoDiagnostico(produtor, propriedadeId)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(["empresa", "admin"] as const)("bloqueia perfil %s antes de consultar o banco", async (papel) => {
    expect(await obterUltimoDiagnostico({ ...produtor, papel }, propriedadeId)).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });

  it("preserva a ausência de NDVI e clima sem fabricar dados de reserva", async () => {
    consulta.maybeSingle.mockResolvedValue({ data: { ...registro, ndvi: null, climate: null }, error: null });
    const salvo = await obterUltimoDiagnostico(produtor, propriedadeId);
    expect(salvo?.resultado.ndvi).toBeNull();
    expect(salvo?.resultado.clima).toBeNull();
    expect(salvo?.resultado.indicadores.ndviMedio).toBeNull();
    expect(salvo?.resultado.indicadores.precipitacaoAnualMm).toBeNull();
    expect(salvo?.resultado.diagnostico).toEqual(registro.result);
  });

  it.each([
    { result: { resumo: "Registro incompleto" } },
    { ndvi: { meses: "inválido" } },
    { sources: { ia: "origem-desconhecida" } },
    { created_at: "data inválida" },
  ])("rejeita registro inválido em vez de mostrar um resultado incorreto", async (alteracao) => {
    consulta.maybeSingle.mockResolvedValue({ data: { ...registro, ...alteracao }, error: null });
    await expect(obterUltimoDiagnostico(produtor, propriedadeId)).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("propaga falha do banco para a página poder informar o erro", async () => {
    consulta.maybeSingle.mockResolvedValue({ data: null, error: new Error("Banco indisponível") });
    await expect(obterUltimoDiagnostico(produtor, propriedadeId)).rejects.toThrow("Banco indisponível");
  });

  it("fornece exemplo demonstrativo sem requisições nem data fictícia de gravação", async () => {
    const salvo = await obterUltimoDiagnostico({ ...produtor, modo: "demo" }, propriedadeId);
    expect(salvo?.criadoEm).toBeNull();
    expect(salvo?.resultado.diagnostico).toEqual(DIAGNOSTICO_DEMO);
    expect(salvo?.resultado.origem).toEqual({ ndvi: "demo", clima: "demo", ia: "demo" });
    expect(createClient).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("não fornece exemplo de uma propriedade demonstrativa alheia", async () => {
    expect(
      await obterUltimoDiagnostico({ ...produtor, modo: "demo", id: "outro-produtor" }, propriedadeId),
    ).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });
});

describe("data de gravação", () => {
  it("devolve o horário gravado pelo banco ao salvar um novo diagnóstico", async () => {
    const criadoEm = await salvarDiagnostico(produtor, propriedadeId, {
      ndvi: registro.ndvi,
      clima,
      resultado: registro.result,
      origem: registro.sources,
      modelo: registro.model,
    });
    expect(criadoEm).toBe(registro.created_at);
    expect(consulta.select).toHaveBeenCalledWith("created_at");
    expect(consulta.insert).toHaveBeenCalledWith({
      property_id: propriedadeId,
      ndvi: registro.ndvi,
      climate: clima,
      result: registro.result,
      sources: registro.sources,
      model: registro.model,
    });
  });

  it("não afirma gravação quando o banco falha", async () => {
    consulta.single.mockResolvedValue({ data: null, error: new Error("Falha ao salvar") });
    await expect(
      salvarDiagnostico(produtor, propriedadeId, {
        ndvi: null,
        clima: null,
        resultado: registro.result,
        origem: registro.sources,
        modelo: null,
      }),
    ).rejects.toThrow("Falha ao salvar");
  });

  it("não grava nem inventa uma data no modo demonstração", async () => {
    expect(
      await salvarDiagnostico({ ...produtor, modo: "demo" }, propriedadeId, {
        ndvi: null,
        clima: null,
        resultado: registro.result,
        origem: registro.sources,
        modelo: null,
      }),
    ).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });
});

describe("limite de uso do diagnóstico", () => {
  const agora = Date.parse("2026-12-12T12:00:00Z");
  const outraPropriedade = "outra-propriedade";
  const haMinutos = (minutos: number) => new Date(agora - minutos * 60_000).toISOString();
  const diagnosticos = (quantidade: number, propriedade = outraPropriedade, minutos = 60) =>
    Array.from({ length: quantidade }, () => ({ propriedadeId: propriedade, criadoEm: haMinutos(minutos) }));

  it("pede para aguardar se a propriedade teve diagnóstico há menos de 2 minutos", () => {
    const recentes = [{ propriedadeId, criadoEm: haMinutos(1.5) }];
    expect(avaliarLimiteDiagnostico(recentes, propriedadeId, agora)).toBe(AVISO_INTERVALO_DIAGNOSTICO);
    expect(AVISO_INTERVALO_DIAGNOSTICO).toBe("Aguarde alguns minutos antes de gerar de novo.");
  });

  it("libera a propriedade depois de 2 minutos e não bloqueia outra propriedade", () => {
    expect(
      avaliarLimiteDiagnostico([{ propriedadeId, criadoEm: haMinutos(2) }], propriedadeId, agora),
    ).toBeNull();
    expect(
      avaliarLimiteDiagnostico(
        [{ propriedadeId: outraPropriedade, criadoEm: haMinutos(0.5) }],
        propriedadeId,
        agora,
      ),
    ).toBeNull();
  });

  it("bloqueia ao atingir o teto do produtor em 24 horas, somando todas as propriedades", () => {
    const teto = LIMITE_DIAGNOSTICOS_24H;
    expect(teto).toBe(70);
    expect(avaliarLimiteDiagnostico(diagnosticos(teto - 1), propriedadeId, agora)).toBeNull();
    expect(avaliarLimiteDiagnostico(diagnosticos(teto), propriedadeId, agora)).toBe(
      AVISO_LIMITE_DIARIO_DIAGNOSTICO,
    );
    // Com os dois limites, avisa o diário: esperar alguns minutos não resolveria
    expect(avaliarLimiteDiagnostico(diagnosticos(teto, propriedadeId, 1), propriedadeId, agora)).toBe(
      AVISO_LIMITE_DIARIO_DIAGNOSTICO,
    );
  });

  it("não conta diagnósticos com mais de 24 horas", () => {
    expect(
      avaliarLimiteDiagnostico(
        diagnosticos(LIMITE_DIAGNOSTICOS_24H, outraPropriedade, 24 * 60),
        propriedadeId,
        agora,
      ),
    ).toBeNull();
  });

  it("conta só as propriedades do produtor, nas últimas 24 horas, com o cliente da sessão", async () => {
    consulta.limit.mockResolvedValue({
      data: [{ property_id: propriedadeId, created_at: haMinutos(1) }],
      error: null,
    });
    expect(await verificarLimiteDiagnostico(produtor, propriedadeId, agora)).toBe(
      AVISO_INTERVALO_DIAGNOSTICO,
    );
    expect(consulta.from).toHaveBeenCalledWith("diagnostics");
    expect(consulta.select).toHaveBeenCalledWith(expect.stringContaining("properties!inner(owner_id)"));
    expect(consulta.eq).toHaveBeenCalledWith("properties.owner_id", produtor.id);
    expect(consulta.gte).toHaveBeenCalledWith("created_at", haMinutos(24 * 60));
    expect(consulta.order).toHaveBeenCalledWith("created_at", { ascending: false });
    expect(consulta.limit).toHaveBeenCalledWith(LIMITE_DIAGNOSTICOS_24H);
  });

  it("libera quando o produtor ainda não tem diagnósticos recentes", async () => {
    consulta.limit.mockResolvedValue({ data: [], error: null });
    expect(await verificarLimiteDiagnostico(produtor, propriedadeId, agora)).toBeNull();
  });

  it("propaga falha do banco em vez de liberar sem conferir", async () => {
    consulta.limit.mockResolvedValue({ data: null, error: new Error("Banco indisponível") });
    await expect(verificarLimiteDiagnostico(produtor, propriedadeId, agora)).rejects.toThrow(
      "Banco indisponível",
    );
  });

  it("não aplica limite no modo demonstração, que não grava diagnósticos", async () => {
    expect(await verificarLimiteDiagnostico({ ...produtor, modo: "demo" }, propriedadeId, agora)).toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });
});
