import type { Metadata } from "next";
import UsersContentCollections from "@/components/products/content/products.content.collection";
import { createPageMetadata } from "@/utils/seo";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = slug
    .split("-")
    .map((word) => word.charAt(0).toLocaleUpperCase("vi") + word.slice(1))
    .join(" ");

  return createPageMetadata({
    title: `Bộ sưu tập ${collection}`,
    description: `Khám phá các mẫu kính trong bộ sưu tập ${collection} tại LYYS Store.`,
    path: `/products/collections/${encodeURIComponent(slug)}`,
  });
}

export default async function CollectionsPage({ params }: Props) {
  const { slug } = await params;

  return <UsersContentCollections slug={slug} />;
}
