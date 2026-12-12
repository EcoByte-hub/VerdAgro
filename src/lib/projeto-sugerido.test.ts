import { describe, expect, it } from "vitest";
import { DIAGNOSTICO_DEMO } from "@/lib/demo/diagnostico-demo";
import { FAZENDA_BOA_VISTA } from "@/lib/demo/fazenda-boa-vista";
import {
  citaNome,
  lerSugestao,
  METODOLOGIA_REFERENCIA,
  sugestaoDaOportunidade,
  type ProjetoSugerido,
} from "./projeto-sugerido";

const propriedadeId = FAZENDA_BOA_VISTA.id;
const [cobertura] = DIAGNOSTICO_DEMO.oportunidades;
const inicial = { propriedadeId, titulo: cobertura.titulo };

describe("sugestaoDaOportunidade", () => {
  it("usa o rascunho do projeto da IA e a metodologia da tabela fixa", () => {
    expect(sugestaoDaOportunidade(propriedadeId, cobertura)).toEqual({
      propriedadeId,
      titulo: "Culturas de cobertura na entressafra",
      pratica: "culturas_cobertura",
      descricao: cobertura.rascunhoProjeto.descricao,
      objetivo: cobertura.rascunhoProjeto.objetivo,
      metodologia: "Verra VM0042",
    });
  });

  it("sem metodologia para 'outra prática'", () => {
    expect(METODOLOGIA_REFERENCIA.outra).toBeNull();
    expect(sugestaoDaOportunidade(propriedadeId, { ...cobertura, pratica: "outra" }).metodologia).toBeNull();
  });

  it("diagnóstico salvo antes do rascunho: só a metodologia é sugerida", () => {
    const { titulo, pratica, descricao, prioridade } = cobertura;
    const antiga = { titulo, pratica, descricao, prioridade };
    const s = sugestaoDaOportunidade(propriedadeId, antiga);
    expect(s).toMatchObject({ descricao: null, objetivo: null, metodologia: "Verra VM0042" });
  });

  it("corta os textos nos limites do formulário", () => {
    const longa = {
      ...cobertura,
      titulo: "t".repeat(200),
      rascunhoProjeto: { descricao: "d".repeat(3000), objetivo: "o".repeat(900) },
    };
    const s = sugestaoDaOportunidade(propriedadeId, longa);
    expect(s.titulo).toHaveLength(120);
    expect(s.descricao).toHaveLength(2000);
    expect(s.objetivo).toHaveLength(500);
  });
});

describe("lerSugestao", () => {
  const guardada: ProjetoSugerido = sugestaoDaOportunidade(propriedadeId, cobertura);
  const bruto = JSON.stringify(guardada);

  it("aceita a sugestão da mesma propriedade e do mesmo título da URL", () => {
    expect(lerSugestao(bruto, inicial)).toEqual(guardada);
  });

  it("ignora sugestão de outra propriedade, de outro título ou sem pré-seleção na URL", () => {
    expect(lerSugestao(bruto, { ...inicial, propriedadeId: "outra" })).toBeNull();
    expect(lerSugestao(bruto, { ...inicial, titulo: "Outro projeto" })).toBeNull();
    expect(lerSugestao(bruto, { propriedadeId: null, titulo: null })).toBeNull();
    expect(lerSugestao(null, inicial)).toBeNull();
  });

  it("ignora conteúdo quebrado ou fora do formato", () => {
    expect(lerSugestao("{não é json", inicial)).toBeNull();
    expect(lerSugestao(JSON.stringify({ ...guardada, pratica: "inventada" }), inicial)).toBeNull();
    expect(lerSugestao(JSON.stringify({ ...guardada, objetivo: "o".repeat(501) }), inicial)).toBeNull();
  });
});

describe("citaNome", () => {
  it("detecta o nome da propriedade na descrição, sem diferenciar maiúsculas", () => {
    expect(citaNome("Projeto na fazenda boa vista, em talhões de soja.", "Fazenda Boa Vista")).toBe(true);
    expect(citaNome("Projeto em talhões de soja.", "Fazenda Boa Vista")).toBe(false);
    expect(citaNome(null, "Fazenda Boa Vista")).toBe(false);
  });
});
