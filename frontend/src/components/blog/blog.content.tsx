"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { blogArticles } from "./blog.data";
import "@/static/css/blog/blog.css";

const categories = [
  "Tất cả",
  ...new Set(blogArticles.map((item) => item.category)),
];

export default function BlogContent() {
  const [category, setCategory] = useState("Tất cả");
  const [search, setSearch] = useState("");

  const articles = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");
    return blogArticles.filter((article) => {
      const matchesCategory =
        category === "Tất cả" || article.category === category;
      const matchesQuery =
        !query ||
        `${article.title} ${article.excerpt} ${article.category}`
          .toLocaleLowerCase("vi")
          .includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [category, search]);

  return (
    <div className="blog-page">
      <header className="blog-hero">
        <div className="blog-hero-copy">
          <span className="blog-kicker">Tạp chí Lyys Store</span>
          <h1>Chuyện về phong cách, bắt đầu từ ánh nhìn.</h1>
          <p>
            Câu chuyện thương hiệu, cảm hứng phối kính và những cập nhật mới
            nhất từ Lyys Store.
          </p>
        </div>
        <div className="blog-hero-art" aria-label="Khu vực hình ảnh Lyys Store">
          <span className="blog-art-sun" />
          <span className="blog-art-glasses" />
          <span className="blog-art-caption">LYYS · EYEWEAR JOURNAL</span>
        </div>
      </header>

      <section className="blog-library" aria-label="Danh sách bài viết">
        <div className="blog-library-heading">
          <div>
            <span className="blog-kicker">Góc nhìn của chúng tôi</span>
            <h2>Bài viết mới nhất</h2>
          </div>
          <Input
            allowClear
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            prefix={<SearchOutlined />}
            placeholder="Tìm bài viết..."
            aria-label="Tìm bài viết"
            className="blog-search"
          />
        </div>

        <div className="blog-filters" aria-label="Lọc theo chủ đề">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
            >
              {item}
            </button>
          ))}
        </div>

        {articles.length ? (
          <div className="blog-grid">
            {articles.map((article, index) => (
              <article
                className={`blog-card blog-card-${article.accent}`}
                key={article.slug}
              >
                <Link
                  href={`/blog/${article.slug}`}
                  className="blog-card-image"
                  aria-label={`Đọc bài viết: ${article.title}`}
                >
                  <span className="blog-card-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="blog-card-image-caption">
                    {article.category}
                  </span>
                </Link>
                <div className="blog-card-copy">
                  <div className="blog-card-meta">
                    <span>{article.category}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3>
                    <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                  </h3>
                  <p>{article.excerpt}</p>
                  <Link
                    href={`/blog/${article.slug}`}
                    className="blog-read-more"
                  >
                    Đọc bài viết <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="blog-empty">
            Không tìm thấy bài viết phù hợp. Hãy thử từ khóa hoặc chủ đề khác.
          </div>
        )}
      </section>
    </div>
  );
}
