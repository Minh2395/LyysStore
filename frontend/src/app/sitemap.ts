import type { MetadataRoute } from "next";
import { blogArticles } from "@/components/blog/blog.data";
import { canonicalUrl } from "@/utils/seo";

const publicPaths = [
  "/home",
  "/about",
  "/blog",
  "/products",
  "/news",
  "/stores",
  "/eye-refraction",
  "/policies/customer",
  "/policies/payment",
  "/policies/security",
  "/policies/shipping",
  "/policies/warranty",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const updatedAt = new Date();

  return [
    ...publicPaths.map((path) => ({
      url: canonicalUrl(path),
      lastModified: updatedAt,
      changeFrequency: "weekly" as const,
      priority: path === "/home" ? 1 : 0.7,
    })),
    ...blogArticles.map((article) => ({
      url: canonicalUrl(`/blog/${article.slug}`),
      lastModified: new Date(`${article.publishedAt}T00:00:00.000Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
