-- Envio da pesquisa pública com limite de volume.
-- Antes, a chave pública fazia INSERT direto em pesquisa_respostas, sem limite:
-- dava para encher a tabela em massa e distorcer os números do campo.
-- Agora o único caminho é a função pesquisa_enviar, que serializa os envios e
-- recusa acima de 200 respostas a cada 10 minutos (o servidor ainda limita por IP).

revoke insert on public.pesquisa_respostas from anon, authenticated;
drop policy if exists "pesquisa: qualquer um envia" on public.pesquisa_respostas;

create or replace function public.pesquisa_enviar(dados jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.pesquisa_respostas;
begin
  perform pg_advisory_xact_lock(hashtext('pesquisa_enviar'));
  if (select count(*) from public.pesquisa_respostas
       where created_at > now() - interval '10 minutes') >= 200 then
    raise exception 'limite de envios da pesquisa atingido' using errcode = 'P0001';
  end if;

  r := jsonb_populate_record(null::public.pesquisa_respostas, dados);

  -- id, created_at e aprovado ficam com o padrão do banco: quem responde não se autoaprova.
  insert into public.pesquisa_respostas (
    origem, perfil, primeiro_nome, fazenda, cidade, uf, culturas, area_faixa, historico,
    praticas, carbono_antes, gasto_consultoria, cooperativa, cooperativa_nome, apresentaria,
    usaria, pagaria, comentario, whatsapp, autoriza_citar, consentimento
  ) values (
    r.origem, r.perfil, r.primeiro_nome, r.fazenda, r.cidade, r.uf, coalesce(r.culturas, '{}'),
    r.area_faixa, r.historico, coalesce(r.praticas, '[]'::jsonb), r.carbono_antes,
    r.gasto_consultoria, r.cooperativa, r.cooperativa_nome, r.apresentaria, r.usaria, r.pagaria,
    r.comentario, r.whatsapp, coalesce(r.autoriza_citar, false), coalesce(r.consentimento, false)
  );
end;
$$;

revoke all on function public.pesquisa_enviar(jsonb) from public;
grant execute on function public.pesquisa_enviar(jsonb) to anon, authenticated;
