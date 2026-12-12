import "server-only";
import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { env, integrations } from "@/lib/env";
import { resumirProvaSocial, type ProvaSocial } from "./prova-social";

type Contagem = Record<string, number>;

export type Citacao = {
  nome: string;
  cidade: string | null;
  uf: string | null;
  area: string | null;
  culturas: string[];
  comentario: string | null;
};

/** Retorno da RPC `pesquisa_estatisticas`: só contagens e depoimentos que a equipe aprovou. */
export type Estatisticas = {
  total: number;
  ultima: string | null;
  cidades: number;
  perfil: Contagem;
  uf: Contagem;
  culturas: Contagem;
  area_faixa: Contagem;
  praticas: Contagem;
  carbono_antes: Contagem;
  gasto_consultoria: Contagem;
  cooperativa: Contagem;
  apresentaria: Contagem;
  usaria: Contagem;
  pagaria: Contagem;
  origem: Contagem;
  contas_produtor: number;
  propriedades: number;
  citacoes_pendentes?: number;
  citacoes: Citacao[];
};

/** Agregados da pesquisa pela chave pública. Sem Supabase ou com erro, devolve null. */
export async function buscarEstatisticas(): Promise<Estatisticas | null> {
  if (!integrations.supabase) return null;
  try {
    const supabase = createClient(env.supabaseUrl!, env.supabasePublishableKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.rpc("pesquisa_estatisticas");
    if (error) {
      console.error("[pesquisa] falha ao ler estatísticas", error.code);
      return null;
    }
    return data as Estatisticas;
  } catch (e) {
    console.error("[pesquisa] falha ao ler estatísticas", e instanceof Error ? e.name : "erro");
    return null;
  }
}

/**
 * Resumo da pesquisa para a landing. Fica em cache para a página continuar estática:
 * com dados, renova a cada hora; sem dados (Supabase fora do ar ou poucas respostas),
 * tenta de novo em minutos.
 */
export async function obterProvaSocial(): Promise<ProvaSocial | null> {
  "use cache";
  const resumo = resumirProvaSocial(await buscarEstatisticas());
  if (resumo) cacheLife("hours");
  else cacheLife("minutes");
  return resumo;
}
