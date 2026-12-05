import type { Metadata } from "next";
import UsersContentShape from "@/components/products/content/products.content.shape";
import { createPageMetadata } from "@/utils/seo";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const shape = slug
    .split("-")
    .map((word) => word.charAt(0).toLocaleUpperCase("vi") + word.slice(1))
    .join(" ");

  return createPageMetadata({
    title: `Kính dáng ${shape}`,
    description: `Khám phá các mẫu kính dáng ${shape} tại LYYS Store.`,
    path: `/products/shape/${encodeURIComponent(slug)}`,
  });
}

export default async function ShapePage({ params }: Props) {
  const { slug } = await params;

  return <UsersContentShape slug={slug} />;
}
