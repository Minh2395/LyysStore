import type { Viewport } from "next";
import { Inter } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";

import "@/app/globals.css";
import NextAuthWrapper from "@/library/next.auth.wrapper";
import AnalyticsScripts from "@/components/seo/analytics-scripts";
import JsonLd from "@/components/seo/json-ld";
import {
  canonicalUrl,
  rootMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/utils/seo";

const inter = Inter({ subsets: ["latin"] });

export const metadata = rootMetadata;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={inter.className}>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "OnlineStore",
                "@id": `${canonicalUrl("/")}#store`,
                name: SITE_NAME,
                url: canonicalUrl("/"),
                description: SITE_DESCRIPTION,
                sameAs: [
                  "https://www.instagram.com/lyys.store1",
                  "https://www.facebook.com/lyys.store1/",
                  "https://www.tiktok.com/@lyys.store",
                ],
              },
              {
                "@type": "WebSite",
                "@id": `${canonicalUrl("/")}#website`,
                name: SITE_NAME,
                url: canonicalUrl("/"),
                inLanguage: "vi-VN",
                publisher: { "@id": `${canonicalUrl("/")}#store` },
              },
            ],
          }}
        />
        <AnalyticsScripts />
        <AntdRegistry>
          <NextAuthWrapper>{children}</NextAuthWrapper>
        </AntdRegistry>
      </body>
    </html>
  );
}
