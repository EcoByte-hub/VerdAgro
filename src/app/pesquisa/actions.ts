"use server";

import { createClient } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { z } from "zod";
import { env, integrations } from "@/lib/env";
import { AREAS, CARBONO, CULTURAS, GASTOS, PAGARIA, PERFIS, PRATICAS, UFS } from "@/lib/pesquisa/opcoes";

const valores = <T extends readonly { valor: string }[]>(l: T) =>
  l.map((o) => o.valor) as [T[number]["valor"], ...T[number]["valor"][]];

const anoAtual = new Date().getFullYear();
const textoCurto = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || null);

const esquema = z.object({
  origem: z
    .string()
    .regex(/^[a-z0-9_-]{1,40}$/)
    .optional()
    .nullable()
    .catch(null),
  perfil: z.enum(valores(PERFIS)),
  primeiro_nome: textoCurto(60),
  fazenda: textoCurto(120),
  cidade: textoCurto(80),
  uf: z.enum(UFS).optional().nullable(),
  culturas: z.array(z.enum(CULTURAS)).max(CULTURAS.length).default([]),
  area_faixa: z.enum(valores(AREAS)).optional().nullable(),
  historico: textoCurto(1000),
  praticas: z
    .array(
      z.object({
        pratica: z.enum(PRATICAS),
        desde: z.number().int().min(1950).max(anoAtual).nullable(),
      }),
    )
    .max(PRATICAS.length)
    .default([]),
  carbono_antes: z.enum(valores(CARBONO)).optional().nullable(),
  gasto_consultoria: z.enum(valores(GASTOS)).optional().nullable(),
  cooperativa: z.enum(["sim", "nao"]).optional().nullable(),
  cooperativa_nome: textoCurto(120),
  apresentaria: z.enum(["sim", "talvez", "nao"]).optional().nullable(),
  usaria: z.enum(["sim", "talvez", "nao"]).optional().nullable(),
  pagaria: z.enum(valores(PAGARIA)).optional().nullable(),
  comentario: textoCurto(1000),
  whatsapp: textoCurto(30),
  autoriza_citar: z.boolean().default(false),
  consentimento: z.literal(true),
  // Campo-isca: pessoas não veem; robôs costumam preencher.
  site: z.string().max(0).optional(),
});

export type RespostaPesquisa = z.input<typeof esquema>;

/** Envios por IP nesta instância do servidor; o banco ainda limita o volume total. */
const LIMITE_POR_IP = 20;
const JANELA_MS = 10 * 60 * 1000;
const MAX_IPS_EM_MEMORIA = 5_000;
const enviosPorIp = new Map<string, number[]>();

/** Tira da memória os IPs sem envio na janela e, no limite, os mais antigos. */
function limparMemoria(agora: number) {
  for (const [chave, tempos] of enviosPorIp) {
    if (tempos.every((t) => agora - t >= JANELA_MS)) enviosPorIp.delete(chave);
  }
  while (enviosPorIp.size >= MAX_IPS_EM_MEMORIA) {
    const maisAntigo = enviosPorIp.keys().next().value;
    if (maisAntigo === undefined) break;
    enviosPorIp.delete(maisAntigo);
  }
}

/**
 * IP do visitante: o último valor do x-forwarded-for, que é o acrescentado pelo proxy da
 * hospedagem. O primeiro valor vem do próprio cliente e pode ser forjado.
 */
function ipDoVisitante(h: Headers): string {
  const cadeia =
    h
      .get("x-forwarded-for")
      ?.split(",")
      .map((v) => v.trim())
      .filter(Boolean) ?? [];
  return cadeia.at(-1) || h.get("x-real-ip") || "desconhecido";
}

function excedeuLimite(ip: string): boolean {
  const agora = Date.now();
  if (!enviosPorIp.has(ip)) limparMemoria(agora);
  const recentes = (enviosPorIp.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  if (recentes.length >= LIMITE_POR_IP) {
    enviosPorIp.set(ip, recentes);
    return true;
  }
  recentes.push(agora);
  enviosPorIp.set(ip, recentes);
  return false;
}

export async function enviarPesquisa(
  dados: RespostaPesquisa,
): Promise<{ ok: true } | { ok: false; erro: string }> {
  const parsed = esquema.safeParse(dados);
  if (!parsed.success) return { ok: false, erro: "Confira as respostas e tente de novo." };
  if (!integrations.supabase) return { ok: false, erro: "Pesquisa indisponível no momento." };

  const h = await headers();
  if (excedeuLimite(ipDoVisitante(h)))
    return { ok: false, erro: "Muitos envios seguidos. Tente de novo em alguns minutos." };

  const linha = { ...parsed.data };
  delete linha.site;
  const supabase = createClient(env.supabaseUrl!, env.supabasePublishableKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await supabase.rpc("pesquisa_enviar", { dados: linha });
  if (error) {
    console.error("[pesquisa] falha ao gravar", error.code);
    return { ok: false, erro: "Não foi possível salvar agora. Tente de novo em instantes." };
  }
  return { ok: true };
}
