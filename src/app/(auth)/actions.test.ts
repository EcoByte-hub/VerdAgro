import { beforeEach, describe, expect, it, vi } from "vitest";

const { createClient, auth, consulta, redirect } = vi.hoisted(() => ({
  createClient: vi.fn(),
  auth: { signInWithPassword: vi.fn(), signUp: vi.fn() },
  consulta: { from: vi.fn(), select: vi.fn(), eq: vi.fn(), single: vi.fn() },
  redirect: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({ createClient }));
vi.mock("@/lib/env", () => ({ integrations: { supabase: true } }));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect }));

import { cadastrar, entrar } from "./actions";

function formulario(campos: Record<string, string>) {
  const dados = new FormData();
  for (const [nome, valor] of Object.entries(campos)) dados.set(nome, valor);
  return dados;
}
const login = { email: "produtor@exemplo.com", senha: "senha-segura" };

beforeEach(() => {
  vi.resetAllMocks();
  // Como o redirect do Next, interrompe a action
  redirect.mockImplementation((url: string) => {
    throw new Error(`redirect:${url}`);
  });
  for (const metodo of ["from", "select", "eq"] as const) consulta[metodo].mockReturnValue(consulta);
  consulta.single.mockResolvedValue({ data: { role: "produtor" }, error: null });
  auth.signInWithPassword.mockResolvedValue({ data: { user: { id: "usuario" } }, error: null });
  createClient.mockResolvedValue({ auth, from: consulta.from });
});

describe("entrar: volta só para páginas do próprio site", () => {
  it("volta para a página protegida que pediu o login", async () => {
    await expect(entrar(undefined, formulario({ ...login, voltar: "/negociacoes/abc" }))).rejects.toThrow(
      "redirect:/negociacoes/abc",
    );
  });

  it.each(["//outro.site", "/\\outro.site", "https://outro.site", "javascript:alert(1)"])(
    "ignora %s e vai para a área do papel",
    async (voltar) => {
      await expect(entrar(undefined, formulario({ ...login, voltar }))).rejects.toThrow("redirect:/produtor");
      expect(redirect).toHaveBeenCalledOnce();
    },
  );
});

describe("cadastrar: não expõe o erro do Supabase", () => {
  const novaConta = () =>
    cadastrar(
      undefined,
      formulario({ nome: "Ana", email: "ana@exemplo.com", senha: "senha-segura", papel: "produtor" }),
    );
  const generica = "Não foi possível criar a conta. Confira os dados ou tente entrar.";

  it.each(["user_already_exists", "email_exists", "erro_desconhecido", undefined])(
    "não revela se o e-mail tem conta (%s)",
    async (code) => {
      auth.signUp.mockResolvedValue({ data: {}, error: { code, status: 422, message: "Detalhe interno" } });
      vi.spyOn(console, "error").mockImplementation(() => {});
      await expect(novaConta()).resolves.toEqual({ erro: generica });
    },
  );

  it.each([
    ["weak_password", /senha é fraca/],
    ["over_email_send_rate_limit", /Aguarde alguns minutos/],
    ["over_request_rate_limit", /Aguarde alguns minutos/],
    ["signup_disabled", /cadastro de novas contas está desativado/],
    ["email_address_invalid", /e-mail não é aceito/],
    ["email_address_not_authorized", /e-mail de confirmação/],
  ])("explica o erro que a pessoa consegue resolver (%s)", async (code, mensagem) => {
    auth.signUp.mockResolvedValue({ data: {}, error: { code, status: 400, message: "Detalhe interno" } });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const resposta = await novaConta();
    expect(resposta?.erro).toMatch(mensagem);
    expect(resposta?.erro).not.toContain("Detalhe interno");
  });

  it("registra o motivo real só no servidor", async () => {
    auth.signUp.mockResolvedValue({
      data: {},
      error: { code: "user_already_exists", status: 422, message: "User already registered" },
    });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const resposta = await novaConta();
    expect(resposta).toEqual({ erro: generica });
    expect(log).toHaveBeenCalledWith(
      "[cadastro] signUp recusado:",
      "user_already_exists",
      "User already registered",
    );
    expect(redirect).not.toHaveBeenCalled();
  });
});
