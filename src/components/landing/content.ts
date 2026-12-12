/**
 * Conteúdo da landing page do VerdAgro.
 * Baseado no documento de concepção do projeto (equipe EcoByte · HackBrasil).
 */

export const nav = [
  { label: "O que é", href: "#credito-de-carbono" },
  { label: "Problema", href: "#problema" },
  { label: "Solução", href: "#solucao" },
  { label: "Diagnóstico", href: "#diagnostico" },
  { label: "Rastreabilidade", href: "#rastreabilidade" },
  { label: "Negócio", href: "#negocio" },
  { label: "Perguntas", href: "#perguntas" },
];

export const carbonBasics = {
  kinds: [
    {
      title: "Redução",
      text: "Uma emissão que deixou de acontecer, como usar menos fertilizante nitrogenado na lavoura.",
    },
    {
      title: "Remoção",
      text: "Carbono retirado do ar e guardado no solo ou na vegetação, como no plantio direto e na recuperação de pastagens.",
    },
  ],
  steps: [
    {
      title: "Como a fazenda gera crédito",
      text: "Plantio direto, culturas de cobertura, integração lavoura-pecuária e recuperação de pastagens aumentam o carbono no solo. Vira crédito a diferença entre o resultado do projeto e o que aconteceria sem ele, a chamada linha de base.",
    },
    {
      title: "Por que precisa de verificação",
      text: "O ganho é medido com uma metodologia reconhecida e conferido por um auditor independente. Só depois disso o crédito é emitido e registrado com número de série.",
    },
    {
      title: "Quem compra e por quê",
      text: "Empresas que querem compensar emissões que ainda não conseguem cortar e, com o SBCE, empresas sujeitas a limites obrigatórios de emissão. Ao usar o crédito, a compradora o aposenta no registro e ele não pode ser vendido de novo.",
    },
  ],
};

export const marketStats = [
  {
    value: 5.07,
    decimals: 2,
    prefix: "",
    suffix: " mi",
    label: "estabelecimentos agropecuários no Brasil",
    source: "IBGE, Censo Agropecuário 2017",
  },
  {
    value: 77,
    decimals: 0,
    prefix: "",
    suffix: "%",
    label: "deles são de agricultura familiar, o público que mais fica de fora",
    source: "IBGE, Censo Agropecuário 2017",
  },
  {
    value: 314.3,
    decimals: 1,
    prefix: "até ",
    suffix: " mi",
    label: "créditos de carbono que o agro pode gerar entre 2025 e 2035 (cenário integral)",
    source: "ABAG / Carbonn Nature, Instituto Equilíbrio e IEAg, 2026",
  },
];

export const problems = {
  produtor: {
    title: "Para o produtor rural",
    items: [
      "Não sabe por onde começar no mercado de carbono",
      "Não tem ferramentas de monitoramento ambiental",
      "Enfrenta complexidade técnica e documental",
      "Paga caro por consultoria, validação e certificação",
      "Não encontra empresas interessadas nos créditos",
      "Desconhece o potencial ambiental da própria terra",
    ],
  },
  empresa: {
    title: "Para a empresa compradora",
    items: [
      "Tem dificuldade para encontrar projetos confiáveis",
      "Não enxerga a origem dos créditos",
      "Não consegue comparar projetos e oportunidades",
      "Precisa acompanhar procedência e certificação",
      "Lida com informações de mercado fragmentadas",
    ],
  },
};

export const audiences = {
  produtor: {
    label: "Produtor rural",
    headline: "Descubra o potencial ambiental da sua terra.",
    text: "Cadastre a propriedade, veja seus limites no mapa e receba um diagnóstico com as práticas sustentáveis que podem virar projeto.",
    items: [
      "Cadastro da propriedade com localização, área e cultura",
      "Mapa interativo com os limites do talhão",
      "Diagnóstico ambiental inicial com IA",
      "Cadastro de projetos, documentos e evidências",
      "Vitrine de projetos e propostas de empresas",
    ],
  },
  empresa: {
    label: "Empresa compradora",
    headline: "Encontre projetos com origem clara.",
    text: "Busque projetos pelo nome ou pelo município e filtre por estado e prática. Veja indicadores, evidências e o estágio de certificação antes de negociar.",
    items: [
      "Perfil empresarial e busca de projetos de carbono",
      "Busca por nome do projeto ou município e filtros por estado e prática",
      "Indicadores ambientais e documentação disponível",
      "Estágio de certificação e volume efetivamente emitido",
      "Manifestação de interesse, propostas e negociação",
    ],
  },
};

export const modules = [
  {
    n: "01",
    title: "Cadastro e mapeamento",
    text: "Propriedade, área em hectares, culturas, histórico de manejo e práticas sustentáveis, com os limites desenhados no mapa.",
    icon: "map",
  },
  {
    n: "02",
    title: "Inteligência ambiental",
    text: "IA, dados climáticos e geográficos para diagnóstico inicial, cobertura vegetal, uso do solo e recomendações de manejo.",
    icon: "sparkles",
  },
  {
    n: "03",
    title: "Gestão de projetos",
    text: "Área envolvida, prática adotada, objetivo, período, evidências e situação de validação, com histórico de acompanhamento.",
    icon: "folder",
  },
  {
    n: "04",
    title: "Vitrine de projetos",
    text: "Página do projeto com localização aproximada, metodologia, indicadores e estágio de certificação. Crédito emitido só aparece depois da verificação independente.",
    icon: "store",
  },
  {
    n: "05",
    title: "Interesse e conversa",
    text: "A empresa manifesta interesse, envia proposta e conversa com o produtor, com histórico registrado. O VerdAgro não compra, vende nem guarda crédito.",
    icon: "handshake",
  },
  {
    n: "06",
    title: "Rastreabilidade",
    text: "Cada projeto carrega sua linha do tempo, do cadastro à comercialização. Estimativa nunca se passa por crédito emitido.",
    icon: "route",
  },
] as const;

export const stages = [
  { title: "Cadastro", kind: "estimativa" },
  { title: "Análise inicial", kind: "estimativa" },
  { title: "Desenvolvimento", kind: "estimativa" },
  { title: "Validação", kind: "processo" },
  { title: "Monitoramento", kind: "processo" },
  { title: "Verificação independente", kind: "processo" },
  { title: "Emissão de créditos", kind: "certificado" },
  { title: "Comercialização", kind: "certificado" },
] as const;

export const journey = [
  { step: "Produtor", text: "Cadastra uma propriedade demonstrativa de 200 hectares." },
  { step: "Diagnóstico", text: "Recebe mapa e diagnóstico ambiental com oportunidades." },
  { step: "Projeto", text: "Cadastra o projeto, registra práticas e anexa evidências." },
  { step: "Vitrine", text: "O projeto aparece com dados e estágio de desenvolvimento." },
  { step: "Empresa", text: "Uma empresa pesquisa projetos e consulta as informações." },
  { step: "Negociação", text: "A empresa manifesta interesse e envia uma solicitação." },
  { step: "Resultado", text: "O produtor recebe o interesse direto no seu painel." },
];

export const business = [
  {
    who: "Produtores rurais",
    items: [
      "Plano gratuito: cadastro e diagnóstico",
      "Planos de monitoramento e gestão (planejado)",
      "Estruturação de projetos",
    ],
  },
  {
    who: "Empresas compradoras",
    items: [
      "Assinatura de busca e análise (planejado)",
      "Inteligência e relatórios (planejado)",
      "Rastreabilidade avançada (planejado)",
    ],
  },
  {
    who: "Conexão",
    items: ["Comissão no futuro, só se a validação jurídica permitir", "Conexão produtor ↔ comprador"],
  },
  {
    who: "Gestão de projetos",
    items: ["Organização documental e acompanhamento", "Projetos coletivos por cooperativa (próximo passo)"],
  },
];

export const differentials = [
  {
    title: "Democratização",
    text: "Pequenos e médios produtores entram no mercado sem precisar de estrutura técnica própria.",
  },
  {
    title: "Projetos coletivos (próximo passo)",
    text: "A ideia é agrupar vários produtores para dividir custos de monitoramento e desenvolvimento. Ainda não está no produto.",
  },
  {
    title: "Atuamos antes do crédito",
    text: "Enquanto a maioria vende créditos prontos, o VerdAgro ajuda a estruturar o projeto desde o início.",
  },
  {
    title: "Um ambiente para cada público",
    text: "Ambientes e jornadas diferentes para quem produz e para quem compra.",
  },
];

export const trust = {
  principles: [
    "Adicionalidade",
    "Linha de base",
    "Permanência",
    "Vazamento de emissões",
    "Metodologias reconhecidas",
    "Evidências e monitoramento",
    "Verificação independente",
  ],
  references: [
    { name: "Verra VM0042", desc: "Metodologia para manejo agrícola aprimorado" },
    { name: "SBCE", desc: "Sistema Brasileiro de Comércio de Emissões" },
    { name: "Lei 15.042/2024", desc: "Marco legal do mercado de carbono no Brasil" },
  ],
};

export const expansion = [
  "Cooperativas e associações",
  "Consultorias ambientais",
  "Certificadoras",
  "Gestão de indicadores ESG",
  "Cadeia de suprimentos",
];
