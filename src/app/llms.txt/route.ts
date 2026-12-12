import { PERGUNTAS_FREQUENTES, SITE } from "@/lib/site";

/** llms.txt: descrição do site em texto simples para leitores automáticos (proposta llmstxt.org). */
export function GET() {
  const faq = PERGUNTAS_FREQUENTES.map((f) => `### ${f.pergunta}\n${f.resposta}`).join("\n\n");
  const corpo = `# ${SITE.nome}

> ${SITE.descricao}

## Páginas
- [Início](${SITE.url}/): o que é, problema, solução, diagnóstico, rastreabilidade, modelo de negócio, validação com produtores e perguntas frequentes
- [Criar conta](${SITE.url}/cadastro): cadastro de produtor rural ou empresa compradora
- [Entrar](${SITE.url}/entrar): acesso à plataforma
- [Pesquisa com produtores](${SITE.url}/pesquisa): questionário de validação com produtores rurais e cooperativas
- [Painel da pesquisa](${SITE.url}/pesquisa/painel): respostas agregadas e depoimentos aprovados, com autorização
- [Código aberto](${SITE.repositorio}): repositório no GitHub

## Perguntas frequentes

${faq}
`;
  return new Response(corpo, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
