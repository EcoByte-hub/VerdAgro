# Arquitetura

## Visão geral

```
Navegador ──► Railway (Next.js 16)
               ├─ proxy.ts ............ renova sessão Supabase e protege rotas
               ├─ Server Components ... páginas (lêem dados via lib/dados)
               ├─ Server Actions ...... login, cadastro, propriedade, diagnóstico, interesse
               └─ lib/diagnostico/gerar.ts
                    ├─ lib/satelite/copernicus.ts ──► Copernicus Statistical API (NDVI Sentinel-2)
                    ├─ lib/clima/nasa-power.ts ─────► NASA POWER (clima)
                    ├─ indicadores.ts (cálculo determinístico)
                    ├─ ia-zai.ts ───────────────────► Z.AI / GLM-5.4 (JSON mode + Zod), preferida
                    └─ ia.ts ───────────────────────► Claude API (saída estruturada), alternativa
               │
               ▼  @supabase/ssr (cookies)
            Supabase: Postgres + PostGIS · Auth · Storage · RLS · Realtime
```

O navegador também fala direto com o Supabase em dois casos, sempre com o token do usuário e sob RLS: o upload de evidências (Storage) e o aviso de interesse novo no painel do produtor (Realtime na tabela `interests`, que só entrega eventos dos projetos dele).

Cada integração externa tem **reserva demonstrativa**: se a variável de ambiente não existir ou a API falhar, o fluxo continua com dados identificados como demonstrativos ([ADR 0006](adr/0006-modo-demonstracao.md)).

## Fluxo do Diagnóstico Inteligente

1. O produtor clica em **Gerar diagnóstico** na página da propriedade.
2. A server action `executarDiagnostico` confere o papel e carrega a propriedade (RLS).
3. `gerarDiagnostico` busca, em paralelo, a série mensal de NDVI do polígono e o clima do centróide.
4. `calcularIndicadores` transforma os dados em números simples (NDVI médio, pico, seca, meses de solo exposto, chuva...).
5. A IA recebe **apenas** dados informados + indicadores e devolve JSON validado pelo schema Zod. Com `ZAI_API_KEY`, o provedor é a Z.AI (GLM-5.4); senão, a Claude; sem nenhuma chave, o diagnóstico demonstrativo.
6. O resultado é salvo em `diagnostics` com a origem de cada parte (`sources`).
7. Cada oportunidade traz um `rascunhoProjeto` (descrição e objetivo), gerado na mesma chamada. Ao clicar em **Criar projeto**, a sugestão vai ao formulário pelo `sessionStorage` (`src/lib/projeto-sugerido.ts`), o que funciona também no modo demonstração, em que nada é salvo. A metodologia de referência vem de uma tabela fixa por prática. Área, datas, informações comerciais e "Publicar" ficam sempre com o produtor. A descrição aparece no marketplace, então o schema pede para não citar o nome da propriedade, e o formulário avisa se citar.

## Modelo de dados

```
auth.users 1─1 profiles (role: produtor | empresa | admin)
profiles   1─N properties (boundary geography Polygon, area_ha e centroid por trigger)
properties 1─N property_practices
properties 1─N diagnostics (ndvi, climate, result, sources, model)
properties 1─N projects (current_stage, is_published, issued_credits*)
projects   1─N project_stage_events (linha do tempo, gravada por trigger)
projects   1─N project_documents (arquivos no bucket "evidencias")
projects   1─N interests (empresa) 1─N interest_messages
```

\* `issued_credits` só pode ser preenchido nos estágios `emissao_creditos` ou `comercializacao` (constraint no banco).

### Views

| View | Para quê | Segurança |
|---|---|---|
| `marketplace_projects` | Projetos publicados com cidade/UF e coordenadas arredondadas | Roda como dona da view; filtra `is_published`; nunca expõe o polígono |
| `propriedades_app` | Polígono em GeoJSON e centróide lat/lng para o mapa | `security_invoker`: respeita o RLS de `properties` |

### Permissões (resumo do RLS)

| Quem | Pode |
|---|---|
| Produtor | Tudo nas próprias propriedades, diagnósticos, projetos e documentos; ver interesses nos próprios projetos |
| Empresa | Ver projetos publicados (sem polígono) e suas evidências; criar, ler e retirar os próprios interesses |
| Participantes de uma negociação | Ler o perfil da outra ponta e trocar mensagens |
| Admin | Ler tudo |
| Anônimo | Nada |

Ninguém altera o próprio `role` pela API. As regras são verificadas por `npm run db:verificar`.

## Negociação

A rota compartilhada `/negociacoes/[id]` exige sessão de produtor ou empresa e carrega a proposta e as mensagens por `lib/dados/negociacoes.ts`. A camada de dados verifica a participação além do RLS. A empresa continua acessando sua conversa se o projeto deixar de ser publicado, sem receber os dados privados do projeto.

Somente o produtor dono responde: de `enviada` para `em_negociacao`, `aceita` ou `recusada`; de `em_negociacao` para `aceita` ou `recusada`. A atualização considera o status lido para evitar sobrescrever uma decisão concorrente. O trigger existente também impede que a empresa altere o status pela API.

Os participantes enviam mensagens por Server Actions com validação Zod (texto sem espaços nas pontas, de 1 a 4.000 caracteres). A autoria vem da sessão; o histórico é ordenado por data e ID. As mensagens continuam disponíveis após a resposta. A conversa é atualizada ao enviar ou pelo botão de atualização; não há assinatura Realtime para mensagens. No modo demonstração, a consulta usa dados identificados e as mutações ficam indisponíveis.

## Interface: movimento, estados e acessibilidade

Segue a seção 7 do styleguide da landing ("o movimento revela dado, não decora"), sem as bibliotecas de animação de lá.

A landing (`/`) e o `/styleguide` são a exceção: vieram do repositório EcoByte-hub/VerdAgroLP com os componentes React Bits originais (`components/reactbits/`, que usam GSAP e Motion), carregados só nessas rotas. As classes de estilo delas ficam no fim de `globals.css`; o que tem o mesmo nome na plataforma (`eyebrow`, `bg-grid`, `--radius-card`) só muda dentro de `.lp`, porque o Next mantém as páginas visitadas no DOM. Âncoras internas usam `<Link href="#secao">`: um `<a>` comum cria uma entrada de histórico que o roteador ignora, e o botão Voltar mostraria a página errada. O `proxy.ts` não roda nessas duas rotas: elas não usam sessão, e sem o Supabase no ar a renovação de uma sessão expirada fica tentando de novo por até ~30 s.

- **Movimento.** Entradas usam `motion-safe:animate-brotar` (e barras de gráfico, `motion-safe:animate-crescer`), definidas em `globals.css` com a curva `--ease-brota`. Com `prefers-reduced-motion`, nada anima e o conteúdo já aparece no lugar.
- **Quando animar.** `useAnimarAoMontar()` só devolve `true` quando o componente monta no navegador (resultado recém-gerado, navegação dentro do app). Num recarregamento, o que veio do servidor aparece parado, sem piscar.
- **Números.** `<Contador valor casas sufixo />` (o CountUp da landing) conta quando aparece na tela, uma vez só. O leitor de tela recebe apenas o valor final, e a largura do número fica reservada para o card não "pular".
- **Estados vazios e de erro.** `EstadoVazio` diz o que falta e o próximo passo. `AvisoDePagina` monta as páginas de 404 e de erro (`app/not-found.tsx`, `app/(app)/not-found.tsx`, `app/(app)/error.tsx`); `/inicio` leva cada papel ao seu painel. Sem WebGL2, os mapas mostram `MapaIndisponivel` com o contorno do polígono em SVG, em vez de derrubar a página.
- **Acessibilidade.** "Pular para o conteúdo" é o primeiro item do Tab. Em fundos verde-escuros, a classe `superficie-escura` troca o contorno de foco por `broto` (contraste acima de 10:1). Texto e texto de exemplo usam `tinta-soft` (a 85% nos campos), nunca `argila`, que não alcança 4,5:1. Títulos seguem a ordem h1 → h2 → h3 (`CardTitle as="h2"` quando o card vem logo abaixo do título da página). Resultados longos não ficam em regiões `aria-live`: um `role="status"` curto avisa o que aconteceu.

## Limitações conhecidas

- **Chuva da NASA POWER** vem de modelos de satélite e tende a subestimar a precipitação em relação às estações em solo. Serve como leitura regional, não como medição da fazenda.
- **NDVI** é um índice de vigor da vegetação. Não mede carbono no solo e não substitui coleta de campo.
- **Plano gratuito do Supabase** pausa o projeto após 7 dias sem uso.
