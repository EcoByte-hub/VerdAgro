-- Permissões por coluna: o estágio do projeto e o crédito emitido só mudam pela função
-- avancar_estagio (security definer), nunca por PATCH direto na API.
--
-- Antes: authenticated tinha INSERT/UPDATE em todas as colunas de projects e INSERT em
-- project_stage_events; o dono podia gravar current_stage = 'emissao_creditos' e
-- issued_credits sem passar pela regra de negócio, e forjar eventos na linha do tempo.
-- O app só escreve as colunas abaixo (src/lib/dados/index.ts: criarProjeto,
-- atualizarProjeto, definirPublicacao) e o trigger log_project_stage é security definer.

revoke insert, update on public.projects from authenticated;

grant insert (
  property_id, owner_id, title, description, practice, area_ha, objective,
  start_date, end_date, methodology, commercial_info, is_published
) on public.projects to authenticated;

grant update (
  title, description, practice, area_ha, objective,
  start_date, end_date, methodology, commercial_info, is_published
) on public.projects to authenticated;

-- A linha do tempo é escrita só pelo banco (trigger e avancar_estagio).
revoke insert on public.project_stage_events from authenticated;
drop policy if exists "linha do tempo: dono registra" on public.project_stage_events;

-- Interesse: a empresa não troca o projeto nem o autor de uma proposta já enviada.
-- O app atualiza só o status (recusa e negociação).
revoke update on public.interests from authenticated;
grant update (status) on public.interests to authenticated;

-- Diagnósticos são histórico: o app só insere e lê. Sem UPDATE/DELETE pela API, o dono
-- não apaga diagnósticos para zerar o limite de uso da IA.
revoke update, delete on public.diagnostics from authenticated;
