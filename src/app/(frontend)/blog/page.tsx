import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { PostCard } from "@/components/blog/PostCard";
import { textosDaListagem } from "@/lib/blog-listagem";
import { getPublishedPosts, getBlogCategories } from "@/lib/payload";

// Revalida periodicamente para refletir publicações do CMS.
export const revalidate = 60;

type Props = { searchParams: Promise<{ categoria?: string; pagina?: string }> };

// Metadados e página usam a mesma lista: uma consulta por requisição.
const buscarCategorias = cache(getBlogCategories);

function pageHref(categoria: string | undefined, page: number) {
  const params = new URLSearchParams();
  if (categoria && categoria !== "todas") params.set("categoria", categoria);
  if (page > 1) params.set("pagina", String(page));
  const qs = params.toString();
  return qs ? `/blog?${qs}` : "/blog";
}

// Cada categoria e página é canônica de si mesma, para o Google poder indexá-las.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { categoria, pagina } = await searchParams;
  const currentPage = Math.max(1, Number(pagina) || 1);
  const categorias = await buscarCategorias();
  const { titulo, descricao } = textosDaListagem(
    categorias.find((c) => c.slug === categoria),
    currentPage,
  );
  return {
    title: titulo,
    description: descricao,
    alternates: {
      canonical: pageHref(categoria, currentPage),
      types: { "application/rss+xml": "/blog/rss.xml" },
    },
  };
}

export default async function BlogPage({ searchParams }: Props) {
  const { categoria, pagina } = await searchParams;
  const currentPage = Math.max(1, Number(pagina) || 1);
  const [
    { docs: posts, hasNextPage, hasPrevPage, totalPages, page: resolvedPage },
    categories,
  ] = await Promise.all([
    getPublishedPosts(12, currentPage, categoria),
    buscarCategorias(),
  ]);
  const activeSlug = categoria && categoria !== "todas" ? categoria : "todas";
  const categoriaAtiva = categories.find((c) => c.slug === categoria);
  const { cabecalho, subtitulo } = textosDaListagem(categoriaAtiva, currentPage);

  return (
    <main>
      <PageHero
        title={cabecalho}
        subtitle={subtitulo}
        crumbs={
          categoriaAtiva
            ? [{ label: "Blog", href: "/blog" }, { label: categoriaAtiva.name }]
            : [{ label: "Blog" }]
        }
        image="/images/banner-blog.jpg"
        imageAlt="Mão com caneta fazendo anotações e gráficos em papel, com notebook exibindo gráficos ao fundo"
      />

      <section className="mx-auto max-w-6xl px-6 py-20">
        {categories.length > 0 && (
          <nav
            aria-label="Filtrar por categoria"
            className="mb-10 flex flex-wrap gap-2"
          >
            <Link
              href="/blog"
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeSlug === "todas"
                  ? "bg-navy text-white"
                  : "bg-surface text-navy hover:bg-line"
              }`}
            >
              Todos
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/blog?categoria=${cat.slug}`}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeSlug === cat.slug
                    ? "bg-navy text-white"
                    : "bg-surface text-navy hover:bg-line"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        )}

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-12 text-center">
            <p className="text-4xl" aria-hidden>
              ✍️
            </p>
            <h2 className="mt-4 text-xl font-semibold text-navy">
              {activeSlug === "todas"
                ? "Em breve, novos conteúdos"
                : "Nenhum artigo nesta categoria ainda"}
            </h2>
            <p className="mt-2 text-gray">
              {activeSlug === "todas"
                ? "Estamos preparando artigos práticos para impulsionar a sua gestão. Volte em breve."
                : "Volte em breve ou confira todos os artigos do blog."}
            </p>
          </div>
        ) : (
          <>
            <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <li key={post.id}>
                  <PostCard post={post} />
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <nav
                aria-label="Paginação do blog"
                className="mt-14 flex items-center justify-center gap-4"
              >
                {hasPrevPage ? (
                  <Link
                    href={pageHref(categoria, (resolvedPage ?? currentPage) - 1)}
                    className="rounded-full border border-line bg-white px-5 py-2 text-sm font-medium text-navy transition-colors hover:border-gold hover:text-gold-ink"
                  >
                    ← Anterior
                  </Link>
                ) : (
                  <span className="rounded-full border border-line px-5 py-2 text-sm font-medium text-gray/40">
                    ← Anterior
                  </span>
                )}

                <span className="text-sm text-gray">
                  Página {resolvedPage ?? currentPage} de {totalPages}
                </span>

                {hasNextPage ? (
                  <Link
                    href={pageHref(categoria, (resolvedPage ?? currentPage) + 1)}
                    className="rounded-full border border-line bg-white px-5 py-2 text-sm font-medium text-navy transition-colors hover:border-gold hover:text-gold-ink"
                  >
                    Próxima →
                  </Link>
                ) : (
                  <span className="rounded-full border border-line px-5 py-2 text-sm font-medium text-gray/40">
                    Próxima →
                  </span>
                )}
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  );
}
