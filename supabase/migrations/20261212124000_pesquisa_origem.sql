-- A origem (?ref=) aparece no painel público: só aceita identificador simples.
-- NOT VALID: vale para novas respostas sem rejeitar linhas antigas.
alter table public.pesquisa_respostas
  drop constraint if exists pesquisa_origem_formato,
  add constraint pesquisa_origem_formato
    check (origem is null or origem ~ '^[a-z0-9_-]{1,40}$') not valid;

update public.pesquisa_respostas
   set origem = null
 where origem is not null and origem !~ '^[a-z0-9_-]{1,40}$';
