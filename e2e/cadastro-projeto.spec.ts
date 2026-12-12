import { expect } from "./fixtures";
import { entrarDemo } from "./fixtures";
import { test } from "./fixtures";

test("passo 3: formulário de novo projeto com pré-seleção do diagnóstico", async ({ page }) => {
  await entrarDemo(page, "produtor");

  await page.goto("/produtor/projetos");
  await page.getByRole("link", { name: "Novo projeto" }).first().click();
  await expect(page).toHaveURL(/\/produtor\/projetos\/nova$/);
  await expect(page.getByLabel("Propriedade", { exact: true })).toBeVisible();
  await expect(page.getByText(/Até .* ha, a área da propriedade/)).toBeVisible();

  // Pré-seleção vinda de uma oportunidade do diagnóstico (query params)
  await page.goto(
    "/produtor/projetos/nova?propriedade=aaaaaaaa-0000-4000-8000-000000000001&pratica=recuperacao_pastagens&titulo=Recupera%C3%A7%C3%A3o%20de%20pastagem",
  );
  await expect(page.getByLabel("Prática", { exact: true })).toHaveValue("recuperacao_pastagens");
  await expect(page.getByLabel("Título", { exact: true })).toHaveValue(/Recuperação de pastagem/);
  // Aberto direto pela URL, sem passar pelo diagnóstico: nada além do que veio na URL
  await expect(page.getByLabel("Descrição", { exact: true })).toHaveValue("");
  await expect(page.getByText("Sugestão do diagnóstico", { exact: true })).toHaveCount(0);

  // Modo demonstração não grava: o aviso aparece e nenhum 5xx estoura (fixture)
  await page.getByLabel("Área do projeto (ha)", { exact: true }).fill("80");
  await page.getByRole("button", { name: "Criar projeto" }).click();
  await expect(page.getByText(/o cadastro não é salvo/i)).toBeVisible();
});

test("passo 3: a oportunidade do diagnóstico pré-preenche descrição, objetivo e metodologia", async ({
  page,
}) => {
  const propriedade = "aaaaaaaa-0000-4000-8000-000000000001";
  await entrarDemo(page, "produtor");
  await page.goto(`/produtor/propriedades/${propriedade}`);
  await page.getByRole("button", { name: /^Gerar diagnóstico$|^Gerar novamente$/ }).click();
  await page.getByRole("link", { name: "Criar projeto: Culturas de cobertura", exact: true }).click();

  await expect(page).toHaveURL(/\/produtor\/projetos\/nova\?/);
  await expect(page.getByText("Sugestão do diagnóstico", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Prática", { exact: true })).toHaveValue("culturas_cobertura");
  await expect(page.getByLabel("Título", { exact: true })).toHaveValue(
    "Culturas de cobertura na entressafra",
  );
  await expect(page.getByLabel("Descrição", { exact: true })).toHaveValue(
    /^Semear braquiária ou mix de plantas/,
  );
  await expect(page.getByLabel("Objetivo", { exact: true })).toHaveValue(
    /^Manter o solo coberto na entressafra/,
  );
  await expect(page.getByLabel("Metodologia de referência", { exact: true })).toHaveValue("Verra VM0042");
  // O que a IA não sabe ou não deve sugerir fica com o produtor
  await expect(page.getByLabel("Área do projeto (ha)", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Informações comerciais", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Publicar no marketplace agora", { exact: true })).not.toBeChecked();

  // A sugestão continua depois de recarregar a página
  await page.reload();
  await expect(page.getByLabel("Objetivo", { exact: true })).toHaveValue(
    /^Manter o solo coberto na entressafra/,
  );
});
