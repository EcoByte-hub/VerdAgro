import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { createServerClient, getClaims } = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  getClaims: vi.fn(),
}));
vi.mock("@supabase/ssr", () => ({ createServerClient }));
vi.mock("@/lib/env", () => ({
  env: { supabaseUrl: "http://127.0.0.1:54321", supabasePublishableKey: "chave-publica" },
  integrations: { supabase: true },
}));

import { atualizarSessao } from "./proxy";

const SESSAO = "sb-127-auth-token=base64-abc";

function requisicao(caminho: string, cookie?: string) {
  return new NextRequest(`http://localhost${caminho}`, { headers: cookie ? { cookie } : {} });
}

const seguiu = (resposta: Response) => resposta.headers.get("x-middleware-next") === "1";

beforeEach(() => {
  vi.resetAllMocks();
  getClaims.mockResolvedValue({ data: { claims: { sub: "usuario" } } });
  createServerClient.mockReturnValue({ auth: { getClaims } });
});

describe("proxy: rota pública sem sessão não chama o Supabase", () => {
  it("segue direto quando não há cookie nenhum", async () => {
    for (const caminho of ["/entrar", "/cadastro", "/pesquisa", "/inicio"]) {
      expect(seguiu(await atualizarSessao(requisicao(caminho))), caminho).toBe(true);
    }
    expect(createServerClient).not.toHaveBeenCalled();
  });

  it("ignora cookies que não são do Supabase", async () => {
    expect(seguiu(await atualizarSessao(requisicao("/entrar", "_ga=GA1.1; tema=escuro")))).toBe(true);
    expect(createServerClient).not.toHaveBeenCalled();
  });
});

describe("proxy: com cookie do Supabase, renova a sessão", () => {
  it("em rota pública", async () => {
    expect(seguiu(await atualizarSessao(requisicao("/entrar", SESSAO)))).toBe(true);
    expect(getClaims).toHaveBeenCalledOnce();
  });

  it("também quando o token vem dividido em partes", async () => {
    await atualizarSessao(
      requisicao("/pesquisa", "sb-127-auth-token.0=parte-a; sb-127-auth-token.1=parte-b"),
    );
    expect(getClaims).toHaveBeenCalledOnce();
  });
});

describe("proxy: rotas protegidas", () => {
  it("sem sessão, manda para /entrar guardando a página pedida", async () => {
    getClaims.mockResolvedValue({ data: null });
    const resposta = await atualizarSessao(requisicao("/produtor/propriedades/1"));
    expect(resposta.status).toBe(307);
    const destino = new URL(resposta.headers.get("location")!);
    expect(destino.pathname).toBe("/entrar");
    expect(destino.searchParams.get("voltar")).toBe("/produtor/propriedades/1");
  });

  it("com sessão válida, segue", async () => {
    expect(seguiu(await atualizarSessao(requisicao("/empresa", SESSAO)))).toBe(true);
  });
});
