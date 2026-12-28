import { describe, expect, it } from "vitest";
import { textosDaListagem } from "./blog-listagem";

const gestao = { name: "Gestão", description: null };

describe("textosDaListagem", () => {
  it("mantém os textos atuais em /blog", () => {
    expect(textosDaListagem(undefined, 1)).toEqual({
      titulo: "Blog",
      cabecalho: "Blog Empresarial Academy",
      descricao:
        "Artigos práticos sobre gestão, vendas, processos e liderança para empresários e gestores de PMEs.",
      subtitulo: "Conteúdo prático sobre gestão, vendas, processos e liderança.",
    });
  });

  it("não repete nenhum texto entre categorias e páginas", () => {
    const listagens = [undefined, gestao, { name: "Vendas" }].flatMap((c) =>
      [1, 2, 3].map((p) => textosDaListagem(c, p)),
    );
    for (const campo of ["titulo", "cabecalho", "descricao", "subtitulo"] as const) {
      expect(new Set(listagens.map((l) => l[campo])).size).toBe(listagens.length);
    }
  });

  it("nomeia a categoria e a página", () => {
    expect(textosDaListagem(gestao, 2).titulo).toBe("Artigos de Gestão, página 2");
  });

  it("usa a descrição cadastrada na categoria quando existe", () => {
    const t = textosDaListagem({ name: "Gestão", description: " Texto do painel. " }, 1);
    expect(t.descricao).toBe("Texto do painel.");
  });
});
