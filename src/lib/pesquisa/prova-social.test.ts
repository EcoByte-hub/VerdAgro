import { describe, expect, it } from "vitest";
import type { Estatisticas } from "./estatisticas";
import {
  contar,
  descreverAutor,
  juntar,
  MAXIMO_CITACOES,
  porcento,
  resumirProvaSocial,
} from "./prova-social";

const LEONARDO = {
  nome: "Leonardo",
  cidade: "Xanxerê",
  uf: "SC",
  area: "ate50",
  culturas: ["Soja", "Milho"],
  comentario: "Daria certo no campo",
};

/** Formato da RPC pesquisa_estatisticas, com os números do painel em dezembro de 2026. */
function estatisticas(mudar: Partial<Estatisticas> = {}): Estatisticas {
  return {
    total: 5,
    ultima: "2026-12-12T16:43:16Z",
    cidades: 4,
    perfil: { produtor: 1, cooperativa: 2, tecnico: 2 },
    uf: { MG: 2, SC: 3 },
    culturas: { Milho: 3, Soja: 2 },
    area_faixa: { ate50: 3, "500a1000": 2 },
    praticas: { "Plantio direto": 3 },
    carbono_antes: { nunca_ouvi: 1, ouvi_nao_tentei: 4 },
    gasto_consultoria: { nunca: 4, mais20k: 1 },
    cooperativa: { sim: 4, nao: 1 },
    apresentaria: { sim: 2, talvez: 2 },
    usaria: { sim: 4, talvez: 1 },
    pagaria: { gratis: 2, ate50: 2, percentual: 1 },
    origem: { direto: 5 },
    contas_produtor: 4,
    propriedades: 3,
    citacoes_pendentes: 0,
    citacoes: [LEONARDO],
    ...mudar,
  };
}

describe("resumirProvaSocial", () => {
  it("tira da pesquisa só os números que a landing mostra", () => {
    expect(resumirProvaSocial(estatisticas())).toEqual({
      total: 5,
      cidades: 4,
      estados: ["SC", "MG"],
      usariam: 4,
      conhecemSemTentar: 4,
      nuncaGastaram: 4,
      naCooperativa: 4,
      apresentariam: 2,
      citacoes: [LEONARDO],
      ultima: "2026-12-12T16:43:16Z",
    });
  });

  it("não usa as contas do app, que incluem demonstração e teste", () => {
    const resumo = resumirProvaSocial(estatisticas());
    expect(resumo).not.toHaveProperty("contas_produtor");
    expect(resumo).not.toHaveProperty("propriedades");
  });

  it("some sem dados ou com poucas respostas", () => {
    expect(resumirProvaSocial(null)).toBeNull();
    expect(resumirProvaSocial(estatisticas({ total: 0 }))).toBeNull();
    expect(resumirProvaSocial(estatisticas({ total: 2 }))).toBeNull();
    expect(resumirProvaSocial(estatisticas({ total: 3 }))).not.toBeNull();
  });

  it("conta zero quando uma resposta não aparece nos agregados", () => {
    const resumo = resumirProvaSocial(
      estatisticas({
        usaria: {},
        carbono_antes: {},
        gasto_consultoria: {},
        cooperativa: {},
        apresentaria: {},
      }),
    );
    expect(resumo).toMatchObject({
      usariam: 0,
      conhecemSemTentar: 0,
      nuncaGastaram: 0,
      naCooperativa: 0,
      apresentariam: 0,
    });
  });

  it("aguenta campos ausentes no retorno da RPC", () => {
    const parcial = { total: 4, cidades: 2, citacoes: [] } as unknown as Estatisticas;
    expect(resumirProvaSocial(parcial)).toMatchObject({
      total: 4,
      estados: [],
      usariam: 0,
      citacoes: [],
      ultima: null,
    });
  });

  it("deixa de fora depoimentos sem texto e limita a quantidade", () => {
    const vazio = { ...LEONARDO, comentario: "  " };
    const semTexto = { ...LEONARDO, comentario: null };
    const muitos = Array.from({ length: 5 }, (_, i) => ({ ...LEONARDO, comentario: `Depoimento ${i}` }));
    const resumo = resumirProvaSocial(estatisticas({ citacoes: [vazio, semTexto, ...muitos] }));
    expect(resumo?.citacoes).toHaveLength(MAXIMO_CITACOES);
    expect(resumo?.citacoes.map((c) => c.comentario)).toEqual([
      "Depoimento 0",
      "Depoimento 1",
      "Depoimento 2",
    ]);
  });

  it("ordena os estados por número de respostas e ignora os zerados", () => {
    const resumo = resumirProvaSocial(estatisticas({ uf: { PR: 1, SC: 3, MG: 3, RS: 0 } }));
    expect(resumo?.estados).toEqual(["MG", "SC", "PR"]);
  });
});

describe("descreverAutor", () => {
  it("monta nome, cidade, área e culturas", () => {
    expect(descreverAutor(LEONARDO)).toBe("Leonardo, Xanxerê/SC · Até 50 ha · Soja, Milho");
  });

  it("pula o que a pessoa não informou", () => {
    expect(descreverAutor({ ...LEONARDO, cidade: null, area: null, culturas: [] })).toBe("Leonardo, SC");
    expect(descreverAutor({ ...LEONARDO, uf: null, culturas: [] })).toBe("Leonardo, Xanxerê · Até 50 ha");
    expect(descreverAutor({ ...LEONARDO, cidade: null, uf: null, area: null, culturas: [] })).toBe(
      "Leonardo",
    );
  });
});

describe("textos", () => {
  it("junta listas com vírgula e 'e'", () => {
    expect(juntar([])).toBe("");
    expect(juntar(["SC"])).toBe("SC");
    expect(juntar(["SC", "MG"])).toBe("SC e MG");
    expect(juntar(["SC", "MG", "PR"])).toBe("SC, MG e PR");
  });

  it("calcula porcentagens inteiras", () => {
    expect(porcento(4, 5)).toBe(80);
    expect(porcento(2, 4)).toBe(50);
    expect(porcento(1, 3)).toBe(33);
    expect(porcento(2, 3)).toBe(67);
    expect(porcento(0, 5)).toBe(0);
    expect(porcento(3, 0)).toBe(0);
  });

  it("usa singular e plural", () => {
    expect(contar(1, "cidade", "cidades")).toBe("1 cidade");
    expect(contar(4, "cidade", "cidades")).toBe("4 cidades");
  });
});
