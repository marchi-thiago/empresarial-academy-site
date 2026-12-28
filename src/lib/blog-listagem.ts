type Categoria = { name: string; description?: string | null };

/**
 * Título, descrição e cabeçalho de cada listagem do blog. Precisam ser
 * diferentes entre si: com textos iguais, o Google trata categorias e páginas
 * como cópia de /blog e ignora a canônica declarada.
 */
export function textosDaListagem(
  categoria: Categoria | undefined,
  pagina: number,
) {
  const sufixo = pagina > 1 ? `, página ${pagina}` : "";
  const complemento = pagina > 1 ? ` Página ${pagina}.` : "";

  if (categoria) {
    const titulo = `Artigos de ${categoria.name}${sufixo}`;
    const descricao =
      categoria.description?.trim() ||
      `Artigos práticos sobre ${categoria.name.toLocaleLowerCase("pt-BR")} para empresários e gestores de PMEs.`;
    return {
      titulo,
      cabecalho: titulo,
      descricao: descricao + complemento,
      subtitulo: descricao + complemento,
    };
  }

  return {
    titulo: `Blog${sufixo}`,
    cabecalho: `Blog Empresarial Academy${sufixo}`,
    descricao: `Artigos práticos sobre gestão, vendas, processos e liderança para empresários e gestores de PMEs.${complemento}`,
    subtitulo: `Conteúdo prático sobre gestão, vendas, processos e liderança.${complemento}`,
  };
}
