# 🌱 VerdAgro

> O VerdAgro é uma plataforma de inteligência ambiental e vitrine de projetos de carbono que conecta produtores rurais e cooperativas a empresas compradoras. Não emite, não compra e não vende créditos.

**No ar:** https://verdagro.app.br (Railway, com Supabase). O endereço `verdagro-production.up.railway.app` continua respondendo.

**Pesquisa com produtores:** https://verdagro.app.br/pesquisa (painel agregado em `/pesquisa/painel`). Use `?ref=nome` para registrar quem trouxe a resposta.

**Categoria:** Economia Verde · **Segmento:** AgTech + ClimateTech · **Modelo:** B2B2C
**Contexto:** projeto do squad **EcoByte** para o **HackBrasil** · A landing page é a página inicial (`/`) da plataforma, trazida de [EcoByte-hub/VerdAgroLP](https://github.com/EcoByte-hub/VerdAgroLP)

O VerdAgro conecta **produtores rurais** a **empresas interessadas em créditos de carbono**. O produtor desenha a propriedade no mapa e recebe um **Diagnóstico Inteligente** (satélite + clima + IA). A empresa encontra projetos com origem rastreável e manifesta interesse.

> ⚖️ A plataforma **não emite certificações** e **nunca confunde estimativa com crédito**: estimativa aparece tracejada, crédito certificado aparece sólido.

---

## 🚀 Rodando em 1 minuto (modo demonstração)

```bash
npm install
npm run dev
```

Abra http://localhost:3000 → **Entrar** → escolha *Produtor rural* ou *Empresa compradora*.

Sem nenhuma variável de ambiente o app roda em **modo demonstração**: dados fictícios identificados na tela, clima real da NASA POWER e NDVI/IA de reserva. Veja [ADR 0006](docs/adr/0006-modo-demonstracao.md).

## 🗄️ Rodando com banco (Supabase local)

Requer [Docker](https://www.docker.com/) rodando.

```bash
npm run db:start        # sobe o Supabase local, aplica migrations e seed
npx supabase status     # mostra a URL e a PUBLISHABLE_KEY
cp .env.example .env.local   # preencha NEXT_PUBLIC_SUPABASE_URL e ..._PUBLISHABLE_KEY
npm run dev
```

Estas contas e a senha `verdagro-demo` existem só no Supabase local criado por `npm run db:start`. Não use essas senhas em produção.

Usuários do seed (senha `verdagro-demo`):

| E-mail | Papel |
|---|---|
| `produtor@demo.verdagro.app` | Produtor (Fazenda Boa Vista, 200 ha) |
| `coop@demo.verdagro.app` | Produtor (cooperativa com projetos extras) |
| `empresa@demo.verdagro.app` | Empresa compradora |

Outros comandos do banco:

```bash
npm run db:reset        # recria o banco do zero (migrations + seed)
npm run db:verificar    # confere 79 regras de segurança (RLS) com os usuários do seed (roda com qualquer dado no banco)
npm run db:tipos        # regenera os tipos TypeScript a partir do schema
```

## 🔌 Integrações (opcionais)

| Integração | Variáveis | Sem ela |
|---|---|---|
| Supabase (banco, login, arquivos) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Modo demonstração |
| Copernicus / Sentinel-2 (NDVI) | `CDSE_CLIENT_ID`, `CDSE_CLIENT_SECRET` | Série de NDVI demonstrativa |
| Z.AI / GLM-5.4 (diagnóstico, preferida) | `ZAI_API_KEY` (opcional `ZAI_MODEL`) | Usa a Claude, se configurada |
| Claude API (diagnóstico, alternativa) | `ANTHROPIC_API_KEY` (opcional `ANTHROPIC_MODEL`) | Diagnóstico demonstrativo |
| NASA POWER (clima) | nenhuma | Fixture real de Rio Verde/GO se a API cair |
| Esri World Imagery (imagem de satélite do mapa base) | nenhuma | Atribuição visível no mapa |
| Nominatim / OpenStreetMap (busca de local no mapa) | nenhuma | Busca mostra erro; o desenho segue normal. Política de uso: 1 busca/s, sem autocompletar |

### SEO e indexação

| O quê | Variável | Observação |
|---|---|---|
| Endereço público (canonical, sitemap, Open Graph, llms.txt) | `NEXT_PUBLIC_SITE_URL` | Padrão: link do Railway |
| Google Search Console | `GOOGLE_SITE_VERIFICATION` | Opcional: o token da propriedade oficial já está no código; a variável só troca por outro |
| Bing Webmaster Tools | `BING_SITE_VERIFICATION` | Só o valor `content` da meta `msvalidate.01` |
| IndexNow (Bing e outros) | `INDEXNOW_KEY` | Servida em `/indexnow.txt`; depois do deploy, `npm run indexnow` |

Rotas públicas para buscadores e assistentes: `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/manifest.webmanifest`. A home traz dados estruturados (Organization, WebSite, SoftwareApplication e FAQPage) com o mesmo texto visível da página.

### Segurança

Cabeçalhos em todas as respostas (HSTS, nosniff, Referrer-Policy e Permissions-Policy) e, em produção, uma Content-Security-Policy que só libera o próprio site, as imagens de satélite, a busca de endereço e o Supabase (testada com mapa, desenho, busca, upload e tempo real). O app pode ser exibido em iframe de sites HTTPS; lá a sessão não se mantém e o login sugere abrir uma aba própria. Retorno pós-login só para caminhos internos, mensagens de erro genéricas, limite de diagnóstico (1 a cada 2 minutos por propriedade e 70 por produtor em 24 horas, conferido antes de chamar as APIs) e permissões por coluna no banco: estágio do projeto e crédito emitido só mudam pela função `avancar_estagio`. Detalhes em `supabase/migrations/20261212140000_grants_por_coluna.sql`. A pesquisa pública (`/pesquisa`) só grava pela função `pesquisa_enviar`, com limite de 20 envios por IP e de 200 respostas a cada 10 minutos no banco; depoimentos só aparecem no painel (`/pesquisa/painel`) depois de aprovados pela equipe.

## 🧰 Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Postgres + PostGIS, Auth, Storage, RLS) · MapLibre GL + Terra Draw · Copernicus Statistical API · NASA POWER · Z.AI (GLM-5.4) / Claude API · Zod · Vitest · Playwright · Railway.

Por que cada escolha: [docs/estudo-tecnico.md](docs/estudo-tecnico.md) e [docs/adr](docs/adr).

## 📁 Estrutura

```
src/
├── app/
│   ├── page.tsx           # landing page (/)
│   ├── styleguide/        # styleguide Terra Viva (/styleguide)
│   ├── (auth)/            # entrar, cadastro e server actions de login
│   ├── (app)/             # área logada: produtor, empresa, marketplace, admin
│   └── inicio/            # redireciona para a área de cada papel
├── components/            # ui/, app/, mapa/, diagnostico/, projeto/, propriedade/
│   ├── landing/           # seções, conteúdo e styleguide da landing
│   └── reactbits/         # micro-interações React Bits (GSAP + Motion) da landing
├── lib/
│   ├── auth/              # sessão, papéis e rotas protegidas
│   ├── clima/             # NASA POWER
│   ├── satelite/          # Copernicus (NDVI)
│   ├── diagnostico/       # schema, indicadores, prompt, IA e orquestrador
│   ├── dados/             # acesso a dados (Supabase ou demo)
│   ├── demo/              # dados demonstrativos
│   ├── geo/               # polígono, área e centróide
│   └── supabase/          # clientes e tipos do banco
└── proxy.ts               # renova sessão e protege rotas
supabase/
├── migrations/            # schema, RLS, views
└── seed.sql               # dados demonstrativos
docs/                      # estudo técnico, ADRs, arquitetura, roteiro da demo
```

## ✅ Qualidade

```bash
npm run check    # lint + tipos + testes
npm run build
```

A CI (GitHub Actions) roda lint, tipos, testes, build e o roteiro E2E em todo PR e em pushes na `main` ou em branches `codex/**`.

Para executar o roteiro no Chromium (desktop e celular): `npx playwright install chromium` e `npm run e2e`. Não precisa de segredos nem Supabase. Veja [cobertura, limitações da demonstração e relatórios](docs/e2e.md).

## 📚 Documentação

- [Visão do produto](docs/produto.md): problema, solução, módulos e escopo do MVP
- [Estudo técnico](docs/estudo-tecnico.md): avaliação das tecnologias
- [Arquitetura e modelo de dados](docs/arquitetura.md)
- [Roteiro da demonstração](docs/roteiro-demo.md)
- [Como contribuir](CONTRIBUTING.md)
- Styleguide **Terra Viva**: rota `/styleguide` e [STYLEGUIDE.md no repositório da landing](https://github.com/EcoByte-hub/VerdAgroLP/blob/main/STYLEGUIDE.md)

---

Desenvolvido pelo squad **EcoByte** 💚
