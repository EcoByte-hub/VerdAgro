import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Sessao } from "@/lib/auth/sessao";

const { exigirPapel, obterPropriedade, salvarDiagnostico, verificarLimiteDiagnostico, gerarDiagnostico } =
  vi.hoisted(() => ({
    exigirPapel: vi.fn(),
    obterPropriedade: vi.fn(),
    salvarDiagnostico: vi.fn(),
    verificarLimiteDiagnostico: vi.fn(),
    gerarDiagnostico: vi.fn(),
  }));
vi.mock("@/lib/auth/sessao", () => ({ exigirPapel }));
vi.mock("@/lib/dados", () => ({ obterPropriedade, salvarDiagnostico, verificarLimiteDiagnostico }));
vi.mock("@/lib/diagnostico/gerar", () => ({ gerarDiagnostico }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { executarDiagnostico } from "./actions";

const sessao: Sessao = {
  modo: "supabase",
  papel: "produtor",
  id: "11111111-1111-4111-8111-111111111111",
  nome: "Produtor",
  organizacao: null,
};
const propriedade = { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" };
const resultado = { ndvi: null, clima: null, diagnostico: {}, origem: {}, modelo: null, falhas: [] };

beforeEach(() => {
  vi.resetAllMocks();
  exigirPapel.mockResolvedValue(sessao);
  obterPropriedade.mockResolvedValue(propriedade);
  verificarLimiteDiagnostico.mockResolvedValue(null);
  gerarDiagnostico.mockResolvedValue(resultado);
  salvarDiagnostico.mockResolvedValue("2026-12-12T12:00:00+00:00");
});

describe("limites antes de gerar o diagnóstico", () => {
  it.each([
    "Aguarde alguns minutos antes de gerar de novo.",
    "Você chegou ao limite de 70 diagnósticos em 24 horas. Tente de novo amanhã.",
  ])("devolve o aviso sem chamar as APIs: %s", async (aviso) => {
    verificarLimiteDiagnostico.mockResolvedValue(aviso);
    await expect(executarDiagnostico(propriedade.id)).resolves.toEqual({ ok: false, erro: aviso });
    expect(verificarLimiteDiagnostico).toHaveBeenCalledWith(sessao, propriedade.id);
    expect(gerarDiagnostico).not.toHaveBeenCalled();
    expect(salvarDiagnostico).not.toHaveBeenCalled();
  });

  it("não chama as APIs se não der para conferir o limite", async () => {
    verificarLimiteDiagnostico.mockRejectedValue(new Error("Banco indisponível"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(executarDiagnostico(propriedade.id)).resolves.toEqual({
      ok: false,
      erro: "Não foi possível gerar o diagnóstico agora. Tente novamente.",
    });
    expect(gerarDiagnostico).not.toHaveBeenCalled();
  });

  it("gera e salva quando está dentro dos limites", async () => {
    await expect(executarDiagnostico(propriedade.id)).resolves.toEqual({
      ok: true,
      resultado,
      criadoEm: "2026-12-12T12:00:00+00:00",
    });
    expect(gerarDiagnostico).toHaveBeenCalledWith(propriedade);
    expect(salvarDiagnostico).toHaveBeenCalledOnce();
  });

  it("não confere limite de propriedade que não é do produtor", async () => {
    obterPropriedade.mockResolvedValue(null);
    await expect(executarDiagnostico(propriedade.id)).resolves.toEqual({
      ok: false,
      erro: "Propriedade não encontrada.",
    });
    expect(verificarLimiteDiagnostico).not.toHaveBeenCalled();
    expect(gerarDiagnostico).not.toHaveBeenCalled();
  });
});
