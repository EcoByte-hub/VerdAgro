"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { COOKIE_DEMO, HOME_DO_PAPEL, type Papel } from "@/lib/auth/rotas";
import { destinoSeguro } from "@/lib/auth/redirecionamento";
import { integrations } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type EstadoForm = { erro?: string; ok?: string } | undefined;

const entrarSchema = z.object({
  email: z.email("Informe um e-mail válido"),
  senha: z.string().min(6, "A senha tem pelo menos 6 caracteres"),
  voltar: z.string().optional(),
});

export async function entrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const dados = entrarSchema.safeParse(Object.fromEntries(formData));
  if (!dados.success) return { erro: dados.error.issues[0].message };
  if (!integrations.supabase) return { erro: "Supabase não configurado: use o acesso de demonstração." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: dados.data.email,
    password: dados.data.senha,
  });
  if (error) return { erro: "E-mail ou senha incorretos." };

  const voltar = destinoSeguro(dados.data.voltar);
  if (voltar) redirect(voltar);

  const { data: perfil } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  redirect(perfil ? HOME_DO_PAPEL[perfil.role] : "/");
}

const cadastroSchema = z.object({
  nome: z.string().min(2, "Informe seu nome"),
  organizacao: z.string().optional(),
  email: z.email("Informe um e-mail válido"),
  senha: z.string().min(8, "Use pelo menos 8 caracteres"),
  papel: z.enum(["produtor", "empresa"], "Escolha o tipo de conta"),
});

/**
 * Erros do cadastro que a pessoa consegue resolver e que não revelam se o e-mail já tem conta.
 * Os outros, inclusive "e-mail já cadastrado", recebem a mensagem genérica.
 */
const ERROS_CADASTRO: Partial<Record<string, string>> = {
  weak_password: "Essa senha é fraca ou já apareceu em vazamentos. Escolha outra, mais longa.",
  over_email_send_rate_limit: "Muitos cadastros em pouco tempo. Aguarde alguns minutos e tente de novo.",
  over_request_rate_limit: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.",
  signup_disabled: "O cadastro de novas contas está desativado no momento.",
  email_provider_disabled: "O cadastro de novas contas está desativado no momento.",
  email_address_invalid: "Esse e-mail não é aceito. Confira o endereço ou use outro.",
  email_address_not_authorized: "Não foi possível enviar o e-mail de confirmação para esse endereço.",
};
const ERRO_CADASTRO_GENERICO = "Não foi possível criar a conta. Confira os dados ou tente entrar.";

export async function cadastrar(_: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const dados = cadastroSchema.safeParse(Object.fromEntries(formData));
  if (!dados.success) return { erro: dados.error.issues[0].message };
  if (!integrations.supabase) return { erro: "Supabase não configurado: use o acesso de demonstração." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: dados.data.email,
    password: dados.data.senha,
    options: {
      data: {
        role: dados.data.papel,
        full_name: dados.data.nome,
        organization_name: dados.data.organizacao ?? "",
      },
    },
  });
  if (error) {
    // A mensagem crua do Supabase diz, por exemplo, se o e-mail já tem conta: fica só no log
    console.error("[cadastro] signUp recusado:", error.code ?? error.status, error.message);
    return { erro: (error.code && ERROS_CADASTRO[error.code]) || ERRO_CADASTRO_GENERICO };
  }
  redirect(HOME_DO_PAPEL[dados.data.papel]);
}

/** MODO DEMONSTRAÇÃO: entra com um usuário fictício sem Supabase. */
export async function entrarDemo(papel: Papel) {
  if (integrations.supabase) redirect("/entrar");
  if (!Object.hasOwn(HOME_DO_PAPEL, papel)) redirect("/entrar");
  (await cookies()).set(COOKIE_DEMO, papel, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
  });
  redirect(HOME_DO_PAPEL[papel]);
}

export async function sair() {
  if (integrations.supabase) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  (await cookies()).delete(COOKIE_DEMO);
  redirect("/entrar");
}
