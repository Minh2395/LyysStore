import type { MetadataRoute } from "next";
import { canonicalUrl, SEO_INDEXING_ENABLED } from "@/utils/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: SEO_INDEXING_ENABLED
      ? {
          userAgent: "*",
          allow: "/",
          disallow: [
            "/dashboard",
            "/auth",
            "/verify",
            "/cart",
            "/orders",
            "/profile",
            "/wishlist",
            "/invoice",
          ],
        }
      : { userAgent: "*", disallow: "/" },
    sitemap: canonicalUrl("/sitemap.xml"),
  };
}
