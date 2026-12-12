-- Pesquisa de validação com produtores (rota pública /pesquisa).
-- Qualquer visitante pode ENVIAR uma resposta; ninguém lê as linhas pela API.
-- O painel /pesquisa/painel usa só a função agregada abaixo, que não devolve
-- dado pessoal, a não ser o primeiro nome de quem autorizou ser citado.

create table if not exists public.pesquisa_respostas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  origem text check (char_length(origem) <= 40),
  perfil text not null check (perfil in ('produtor', 'cooperativa', 'tecnico', 'outro')),
  primeiro_nome text check (char_length(primeiro_nome) <= 60),
  fazenda text check (char_length(fazenda) <= 120),
  cidade text check (char_length(cidade) <= 80),
  uf text check (uf ~ '^[A-Z]{2}$'),
  culturas text[] not null default '{}',
  area_faixa text check (area_faixa in ('ate50', '50a200', '200a500', '500a1000', 'mais1000')),
  historico text check (char_length(historico) <= 1000),
  praticas jsonb not null default '[]'::jsonb,
  carbono_antes text check (carbono_antes in ('nunca_ouvi', 'ouvi_nao_tentei', 'ofereceram', 'tentei_desisti', 'participo')),
  gasto_consultoria text check (gasto_consultoria in ('nunca', 'ate1k', '1a5k', '5a20k', 'mais20k')),
  cooperativa text check (cooperativa in ('sim', 'nao')),
  cooperativa_nome text check (char_length(cooperativa_nome) <= 120),
  apresentaria text check (apresentaria in ('sim', 'talvez', 'nao')),
  usaria text check (usaria in ('sim', 'talvez', 'nao')),
  pagaria text check (pagaria in ('gratis', 'ate50', '50a150', 'mais150', 'percentual')),
  comentario text check (char_length(comentario) <= 1000),
  whatsapp text check (char_length(whatsapp) <= 30),
  autoriza_citar boolean not null default false,
  consentimento boolean not null check (consentimento)
);

alter table public.pesquisa_respostas enable row level security;

drop policy if exists "pesquisa: qualquer um envia" on public.pesquisa_respostas;
create policy "pesquisa: qualquer um envia"
  on public.pesquisa_respostas for insert
  to anon, authenticated
  with check (consentimento);

revoke all on public.pesquisa_respostas from anon, authenticated;
grant insert on public.pesquisa_respostas to anon, authenticated;

create or replace function public.pesquisa_estatisticas()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with r as (select * from public.pesquisa_respostas)
  select jsonb_build_object(
    'total', (select count(*) from r),
    'ultima', (select max(created_at) from r),
    'perfil', coalesce((select jsonb_object_agg(perfil, n) from (select perfil, count(*) n from r group by perfil) x), '{}'),
    'uf', coalesce((select jsonb_object_agg(uf, n) from (select uf, count(*) n from r where uf is not null group by uf) x), '{}'),
    'cidades', (select count(distinct lower(cidade)) from r where cidade is not null and cidade <> ''),
    'culturas', coalesce((select jsonb_object_agg(c, n) from (select c, count(*) n from r, unnest(r.culturas) c group by c) x), '{}'),
    'area_faixa', coalesce((select jsonb_object_agg(area_faixa, n) from (select area_faixa, count(*) n from r where area_faixa is not null group by area_faixa) x), '{}'),
    'praticas', coalesce((select jsonb_object_agg(p, n) from (select p->>'pratica' p, count(*) n from r, jsonb_array_elements(r.praticas) p group by 1) x), '{}'),
    'carbono_antes', coalesce((select jsonb_object_agg(carbono_antes, n) from (select carbono_antes, count(*) n from r where carbono_antes is not null group by 1) x), '{}'),
    'gasto_consultoria', coalesce((select jsonb_object_agg(gasto_consultoria, n) from (select gasto_consultoria, count(*) n from r where gasto_consultoria is not null group by 1) x), '{}'),
    'cooperativa', coalesce((select jsonb_object_agg(cooperativa, n) from (select cooperativa, count(*) n from r where cooperativa is not null group by 1) x), '{}'),
    'apresentaria', coalesce((select jsonb_object_agg(apresentaria, n) from (select apresentaria, count(*) n from r where apresentaria is not null group by 1) x), '{}'),
    'usaria', coalesce((select jsonb_object_agg(usaria, n) from (select usaria, count(*) n from r where usaria is not null group by 1) x), '{}'),
    'pagaria', coalesce((select jsonb_object_agg(pagaria, n) from (select pagaria, count(*) n from r where pagaria is not null group by 1) x), '{}'),
    'origem', coalesce((select jsonb_object_agg(coalesce(origem, 'direto'), n) from (select origem, count(*) n from r group by 1) x), '{}'),
    'contas_produtor', (select count(*) from public.profiles where role = 'produtor'),
    'propriedades', (select count(*) from public.properties),
    'citacoes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'nome', primeiro_nome, 'cidade', cidade, 'uf', uf, 'area', area_faixa,
        'culturas', culturas, 'comentario', comentario
      ) order by created_at desc)
      from r where autoriza_citar and primeiro_nome is not null
    ), '[]')
  );
$$;

revoke all on function public.pesquisa_estatisticas() from public;
grant execute on function public.pesquisa_estatisticas() to anon, authenticated;
