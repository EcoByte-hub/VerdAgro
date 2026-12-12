-- Endurece a pesquisa pública (revisão de segurança do PR #41).
-- 1) O insert direto pela API (chave pública) não passa pelo Zod do servidor:
--    o banco passa a validar formato e valores de culturas e práticas, e a
--    função do painel ignora elementos fora do formato, para não cair.
-- 2) Depoimentos só aparecem no painel depois de aprovados pela equipe
--    (coluna aprovado, editada no painel do Supabase). Quem responde não
--    consegue se autoaprovar.

alter table public.pesquisa_respostas
  add column if not exists aprovado boolean not null default false;

alter table public.pesquisa_respostas
  drop constraint if exists pesquisa_culturas_validas,
  add constraint pesquisa_culturas_validas check (
    cardinality(culturas) <= 14
    and array_position(culturas, null) is null
    and culturas <@ array[
      'Soja', 'Milho', 'Café', 'Cana-de-açúcar', 'Gado de corte', 'Gado de leite', 'Feijão',
      'Arroz', 'Trigo', 'Algodão', 'Hortaliças', 'Frutas', 'Eucalipto', 'Outra'
    ]::text[]
  );

alter table public.pesquisa_respostas
  drop constraint if exists pesquisa_praticas_validas,
  add constraint pesquisa_praticas_validas check (
    jsonb_typeof(praticas) = 'array' and jsonb_array_length(praticas) <= 6
  );

drop policy if exists "pesquisa: qualquer um envia" on public.pesquisa_respostas;
create policy "pesquisa: qualquer um envia"
  on public.pesquisa_respostas for insert
  to anon, authenticated
  with check (consentimento and not aprovado);

create or replace function public.pesquisa_estatisticas()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with r as (select * from public.pesquisa_respostas),
  pr as (
    select e->>'pratica' as pratica
    from r, jsonb_array_elements(case when jsonb_typeof(r.praticas) = 'array' then r.praticas else '[]'::jsonb end) e
    where jsonb_typeof(e) = 'object'
      and e->>'pratica' = any (array[
        'Plantio direto', 'Rotação de culturas', 'Recuperação de pastagens',
        'Culturas de cobertura', 'Integração lavoura-pecuária', 'Manejo do solo'
      ])
  )
  select jsonb_build_object(
    'total', (select count(*) from r),
    'ultima', (select max(created_at) from r),
    'perfil', coalesce((select jsonb_object_agg(perfil, n) from (select perfil, count(*) n from r group by perfil) x), '{}'),
    'uf', coalesce((select jsonb_object_agg(uf, n) from (select uf, count(*) n from r where uf is not null group by uf) x), '{}'),
    'cidades', (select count(distinct lower(cidade)) from r where cidade is not null and cidade <> ''),
    'culturas', coalesce((select jsonb_object_agg(c, n) from (select c, count(*) n from r, unnest(r.culturas) c where c is not null group by c) x), '{}'),
    'area_faixa', coalesce((select jsonb_object_agg(area_faixa, n) from (select area_faixa, count(*) n from r where area_faixa is not null group by area_faixa) x), '{}'),
    'praticas', coalesce((select jsonb_object_agg(pratica, n) from (select pratica, count(*) n from pr group by 1) x), '{}'),
    'carbono_antes', coalesce((select jsonb_object_agg(carbono_antes, n) from (select carbono_antes, count(*) n from r where carbono_antes is not null group by 1) x), '{}'),
    'gasto_consultoria', coalesce((select jsonb_object_agg(gasto_consultoria, n) from (select gasto_consultoria, count(*) n from r where gasto_consultoria is not null group by 1) x), '{}'),
    'cooperativa', coalesce((select jsonb_object_agg(cooperativa, n) from (select cooperativa, count(*) n from r where cooperativa is not null group by 1) x), '{}'),
    'apresentaria', coalesce((select jsonb_object_agg(apresentaria, n) from (select apresentaria, count(*) n from r where apresentaria is not null group by 1) x), '{}'),
    'usaria', coalesce((select jsonb_object_agg(usaria, n) from (select usaria, count(*) n from r where usaria is not null group by 1) x), '{}'),
    'pagaria', coalesce((select jsonb_object_agg(pagaria, n) from (select pagaria, count(*) n from r where pagaria is not null group by 1) x), '{}'),
    'origem', coalesce((select jsonb_object_agg(coalesce(origem, 'direto'), n) from (select origem, count(*) n from r group by 1) x), '{}'),
    'contas_produtor', (select count(*) from public.profiles where role = 'produtor'),
    'propriedades', (select count(*) from public.properties),
    'citacoes_pendentes', (select count(*) from r where autoriza_citar and not aprovado),
    'citacoes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'nome', primeiro_nome, 'cidade', cidade, 'uf', uf, 'area', area_faixa,
        'culturas', culturas, 'comentario', comentario
      ) order by created_at desc)
      from r where autoriza_citar and aprovado and primeiro_nome is not null
    ), '[]')
  );
$$;

revoke all on function public.pesquisa_estatisticas() from public;
grant execute on function public.pesquisa_estatisticas() to anon, authenticated;
