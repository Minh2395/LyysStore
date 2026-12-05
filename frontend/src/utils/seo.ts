import type { Metadata } from "next";

export const SITE_NAME = "LYYS Store";
export const SITE_DESCRIPTION =
  "Khám phá kính mắt thời trang, gọng kính và phụ kiện được tuyển chọn tại LYYS Store.";
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
);

if (SITE_URL.protocol !== "https:" && SITE_URL.protocol !== "http:") {
  throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
}

SITE_URL.pathname = "/";
SITE_URL.search = "";
SITE_URL.hash = "";

export const SEO_INDEXING_ENABLED =
  process.env.SEO_INDEXING_ENABLED?.toLowerCase() !== "false";

const defaultKeywords = [
  "LYYS Store",
  "kính mắt",
  "gọng kính",
  "kính thời trang",
  "kính mát",
];

const defaultImage = (() => {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) return undefined;

  try {
    return new URL("/uploads/about/about1.jpg", backendUrl).toString();
  } catch {
    return undefined;
  }
})();

export function canonicalUrl(path: string) {
  return new URL(path.startsWith("/") ? path : `/${path}`, SITE_URL).toString();
}

export function absoluteImageUrl(image?: string | null) {
  if (!image) return undefined;

  try {
    if (/^https?:\/\//i.test(image)) return new URL(image).toString();
    return new URL(image, process.env.NEXT_PUBLIC_BACKEND_URL || SITE_URL).toString();
  } catch {
    return undefined;
  }
}

export function createPageMetadata({
  title,
  description,
  path,
  image,
  keywords = [],
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  keywords?: string[];
  type?: "website" | "article";
}): Metadata {
  const pageUrl = canonicalUrl(path);
  const imageUrl = absoluteImageUrl(image) || defaultImage;
  const pageKeywords = [...new Set([...defaultKeywords, ...keywords])];
  const shareTitle = `${title} | ${SITE_NAME}`;

  return {
    title,
    description,
    keywords: pageKeywords,
    alternates: { canonical: pageUrl },
    openGraph: {
      type,
      locale: "vi_VN",
      url: pageUrl,
      siteName: SITE_NAME,
      title: shareTitle,
      description,
      ...(imageUrl ? { images: [{ url: imageUrl }] } : {}),
      ...(process.env.NEXT_PUBLIC_FACEBOOK_APP_ID
        ? { facebook: { appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID } }
        : {}),
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: shareTitle,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}

export function privatePageMetadata(title: string): Metadata {
  return {
    title,
    description: `${title} tại LYYS Store.`,
    robots: { index: false, follow: false },
  };
}

export const rootMetadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: "LYYS Store | Kính mắt thời trang",
    template: "%s | LYYS Store",
  },
  description: SITE_DESCRIPTION,
  keywords: defaultKeywords,
  robots: {
    index: SEO_INDEXING_ENABLED,
    follow: SEO_INDEXING_ENABLED,
    googleBot: {
      index: SEO_INDEXING_ENABLED,
      follow: SEO_INDEXING_ENABLED,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: canonicalUrl("/"),
    siteName: SITE_NAME,
    title: "LYYS Store | Kính mắt thời trang",
    description: SITE_DESCRIPTION,
    ...(defaultImage ? { images: [{ url: defaultImage }] } : {}),
    ...(process.env.NEXT_PUBLIC_FACEBOOK_APP_ID
      ? { facebook: { appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID } }
      : {}),
  },
  twitter: {
    card: defaultImage ? "summary_large_image" : "summary",
    title: "LYYS Store | Kính mắt thời trang",
    description: SITE_DESCRIPTION,
    ...(defaultImage ? { images: [defaultImage] } : {}),
  },
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
      : {}),
  },
};
