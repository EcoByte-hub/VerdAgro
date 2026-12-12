/**
 * Dados públicos do site, usados nos metadados, no sitemap, no robots.txt,
 * no llms.txt e nos dados estruturados (JSON-LD). Uma fonte só, para que o
 * nome e a descrição sejam os mesmos em todo lugar.
 */

const url = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://verdagro.app.br").replace(
  /\/+$/,
  "",
);

export const SITE = {
  url,
  nome: "VerdAgro",
  titulo: "VerdAgro · Diagnóstico ambiental e vitrine de carbono",
  descricao:
    "O VerdAgro é uma plataforma de inteligência ambiental e vitrine de projetos de carbono que conecta produtores rurais e cooperativas a empresas compradoras.",
  equipe: "EcoByte",
  repositorio: "https://github.com/EcoByte-hub/VerdAgro",
} as const;

/** Perguntas frequentes: o mesmo texto aparece na página e no JSON-LD FAQPage. */
export const PERGUNTAS_FREQUENTES = [
  {
    pergunta: "O que é o VerdAgro?",
    resposta:
      "O VerdAgro é uma plataforma de inteligência ambiental e vitrine de projetos de carbono que conecta produtores rurais e cooperativas a empresas compradoras. O produtor desenha a propriedade no mapa, recebe um diagnóstico com satélite, clima e IA, organiza o projeto com evidências e fica visível para empresas compradoras.",
  },
  {
    pergunta: "O VerdAgro emite ou certifica créditos de carbono?",
    resposta:
      "Não. A plataforma organiza o diagnóstico, o projeto e as evidências. A verificação e a emissão de créditos são feitas por certificadoras independentes, fora do VerdAgro.",
  },
  {
    pergunta: "A estimativa do diagnóstico garante renda ao produtor?",
    resposta:
      "Não. O diagnóstico é uma triagem inicial: mostra o que a área já indica e o que ainda precisa ser comprovado. O resultado de um projeto depende de verificação independente, da metodologia aplicada e do mercado.",
  },
  {
    pergunta: "De onde vêm os dados do diagnóstico?",
    resposta:
      "De imagens do satélite Sentinel-2, do programa europeu Copernicus, e do histórico de chuva e temperatura da NASA POWER. A plataforma calcula indicadores como índice de vegetação médio, na seca e meses de solo exposto.",
  },
  {
    pergunta: "O que a inteligência artificial faz no VerdAgro?",
    resposta:
      "A IA interpreta os indicadores já calculados pela plataforma e lista o que precisa ser comprovado e quais documentos reunir. Ela não calcula carbono, não estima créditos nem receita, e a resposta só aparece se passar por uma checagem de formato.",
  },
  {
    pergunta: "A empresa compradora vê o mapa da minha fazenda?",
    resposta:
      "Não. Na vitrine, a empresa vê o município, a prática e o estágio do projeto, com localização aproximada. O desenho da propriedade não é enviado para a empresa.",
  },
  {
    pergunta: "Quanto custa para o produtor?",
    resposta:
      "O cadastro da propriedade, o mapa e o diagnóstico são gratuitos para o produtor. No MVP, o uso é gratuito e não há pagamentos; o modelo de negócio prevê, no futuro, assinatura para empresas compradoras.",
  },
  {
    pergunta: "Quem desenvolve o VerdAgro?",
    resposta:
      "A equipe EcoByte, finalista do Hack Brasil 2026 na trilha Meio ambiente e economia verde. O código é aberto no GitHub.",
  },
] as const;
