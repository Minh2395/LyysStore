import type { Metadata } from "next";
import UsersContentMaterial from "@/components/products/content/products.content.material";
import { createPageMetadata } from "@/utils/seo";

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const material = slug
    .split("-")
    .map((word) => word.charAt(0).toLocaleUpperCase("vi") + word.slice(1))
    .join(" ");

  return createPageMetadata({
    title: `Kính gọng ${material}`,
    description: `Khám phá các mẫu kính gọng ${material} tại LYYS Store.`,
    path: `/products/material/${encodeURIComponent(slug)}`,
  });
}

export default async function MaterialPage({ params }: Props) {
  const { slug } = await params;

  return <UsersContentMaterial slug={slug} />;
}
