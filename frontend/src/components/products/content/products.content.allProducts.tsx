"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WishlistToggleButton } from "@/components/users/content/users.content.wishlist";
import "../../../static/css/products/products.content.material.css";

export default function UsersContentProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [sort, setSort] = useState<"asc" | "desc">("asc");
  const [view, setView] = useState<"grid" | "list">("grid");

  const bannerAllProducts = `${process.env.NEXT_PUBLIC_BACKEND_URL}/uploads/banners/all-products.png`;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/products`,
        );

        const result = await res.json();

        setProducts(result.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return <p>Đang tải...</p>;
  }

  const sortedProducts = [...products].sort((a, b) => {
    return sort === "asc"
      ? a.base_price - b.base_price
      : b.base_price - a.base_price;
  });

  return (
    <div className="material-page">
      {/* Banner */}
      <section className="material-banner">
        <img src={bannerAllProducts} alt="Tất cả sản phẩm" />
      </section>

      {/* Toolbar */}
      <section className="material-toolbar">
        <h2>Tất cả sản phẩm ({products.length})</h2>

        <div className="toolbar-actions">
          <button
            className={sort === "asc" ? "active" : ""}
            onClick={() => setSort("asc")}
          >
            Giá tăng dần
          </button>

          <button
            className={sort === "desc" ? "active" : ""}
            onClick={() => setSort("desc")}
          >
            Giá giảm dần
          </button>

          <button
            className={view === "grid" ? "active" : ""}
            onClick={() => setView("grid")}
          >
            ▦ Grid
          </button>

          <button
            className={view === "list" ? "active" : ""}
            onClick={() => setView("list")}
          >
            ☰ List
          </button>
        </div>
      </section>

      {/* Products */}
      <section className={view === "grid" ? "products-grid" : "products-list"}>
        {sortedProducts.map((product) => (
          <article key={product._id} className="product-card">
            <Link href={`/products/${product._id}`} className="product-card__image-link">
              <img
                src={
                  product.image
                    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}${product.image}`
                    : "/images/no-image.jpg"
                }
                alt={product.name}
              />
            </Link>
            <div className="product-card__details">
              <div className="product-card__name-row">
                <Link href={`/products/${product._id}`} className="product-card__name-link">
                  <h3>{product.name}</h3>
                </Link>
                <WishlistToggleButton
                  product={{
                    _id: product._id,
                    name: product.name,
                    base_price: Number(product.base_price ?? 0),
                    slug: product.slug,
                    image: product.image,
                  }}
                />
              </div>
              <strong>{product.base_price?.toLocaleString("vi-VN")}₫</strong>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
