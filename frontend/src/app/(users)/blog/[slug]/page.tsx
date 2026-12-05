import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogArticles } from "@/components/blog/blog.data";
import JsonLd from "@/components/seo/json-ld";
import { canonicalUrl, createPageMetadata, SITE_NAME } from "@/utils/seo";
import "@/static/css/blog/blog.css";

export function generateStaticParams() {
  return blogArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = blogArticles.find((item) => item.slug === slug);

  if (!article) {
    return createPageMetadata({
      title: "Bài viết không tồn tại",
      description: "Bài viết này hiện không khả dụng tại LYYS Store.",
      path: `/blog/${encodeURIComponent(slug)}`,
    });
  }

  return createPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/blog/${article.slug}`,
    type: "article",
    keywords: [article.category, "cẩm nang kính mắt"],
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = blogArticles.find((item) => item.slug === slug);
  if (!article) notFound();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt,
          dateModified: article.publishedAt,
          inLanguage: "vi-VN",
          mainEntityOfPage: canonicalUrl(`/blog/${article.slug}`),
          author: { "@type": "Organization", name: SITE_NAME },
          publisher: { "@type": "Organization", name: SITE_NAME },
        }}
      />
      <article className={`blog-detail blog-detail-${article.accent}`}>
        <Link href="/blog" className="blog-back-link">
          ← Tất cả bài viết
        </Link>
        <header className="blog-detail-header">
          <span className="blog-kicker">{article.category}</span>
          <h1>{article.title}</h1>
          <p>{article.excerpt}</p>
          <div className="blog-detail-meta">
            <time dateTime={article.publishedAt}>
              {new Date(`${article.publishedAt}T00:00:00`).toLocaleDateString(
                "vi-VN",
                { day: "numeric", month: "long", year: "numeric" },
              )}
            </time>
            <span>{article.readTime}</span>
          </div>
        </header>
        <div className="blog-detail-cover" aria-label="Hình ảnh bài viết">
          <span>Vị trí hình ảnh bài viết Lyys Store</span>
        </div>
        <div className="blog-detail-body">
          {article.content.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <footer className="blog-detail-footer">
          <span>Lyys Store · Eyewear Journal</span>
          <Link href="/blog">Khám phá thêm bài viết →</Link>
        </footer>
      </article>
    </>
  );
}
