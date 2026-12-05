import { cache } from "react";
import type { Metadata } from "next";
import UsersProductDetails from "@/components/users/content/users.content.product_details";
import JsonLd from "@/components/seo/json-ld";
import { absoluteImageUrl, canonicalUrl, createPageMetadata } from "@/utils/seo";

interface ProductSeoData {
  _id?: string;
  id?: string;
  name?: string;
  description?: string | null;
  image?: string | null;
  images?: string[];
  base_price?: number | string | null;
  status?: string;
}

const getProduct = cache(async (id: string): Promise<ProductSeoData | null> => {
  if (!id) throw new Error("Missing product id");

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/products/${encodeURIComponent(id)}`,
    { cache: "no-store" },
  );

  if (!res.ok) {
    throw new Error("Failed to fetch product");
  }

  const response: { data?: ProductSeoData | null } = await res.json();
  return response.data ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  const title = product?.name || "Sản phẩm kính mắt";
  const description =
    product?.description?.trim() ||
    `Khám phá ${title.toLocaleLowerCase("vi")} tại LYYS Store.`;

  const metadata = createPageMetadata({
    title,
    description,
    path: `/products/${encodeURIComponent(id)}`,
    image: product?.image || product?.images?.[0],
    type: "website",
    keywords: ["mua kính mắt", title],
  });

  if (product && product.status !== "ACTIVE") {
    metadata.robots = { index: false, follow: false };
  }

  return metadata;
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!id) {
    return <div>Invalid product id</div>;
  }

  const product = await getProduct(id);
  const price = Number(product?.base_price);
  const hasValidPrice =
    product?.base_price !== undefined &&
    product.base_price !== null &&
    String(product.base_price).trim() !== "" &&
    Number.isFinite(price) &&
    price >= 0;
  const images = (product?.images?.length
    ? product.images
    : product?.image
      ? [product.image]
      : []
  )
    .map(absoluteImageUrl)
    .filter((image): image is string => Boolean(image));
  const detailProduct = product
    ? {
        ...product,
        description: product.description ?? undefined,
        base_price: product.base_price ?? undefined,
      }
    : null;

  return (
    <>
      {product?.name && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            ...(product._id || product.id
              ? { sku: product._id || product.id }
              : {}),
            ...(product.description ? { description: product.description } : {}),
            ...(images.length ? { image: images } : {}),
            ...(hasValidPrice
              ? {
                  offers: {
                    "@type": "Offer",
                    url: canonicalUrl(`/products/${encodeURIComponent(id)}`),
                    price: price.toFixed(0),
                    priceCurrency: "VND",
                    availability:
                      product.status === "ACTIVE"
                        ? "https://schema.org/InStock"
                        : "https://schema.org/OutOfStock",
                  },
                }
              : {}),
          }}
        />
      )}
      <UsersProductDetails product={detailProduct} />
    </>
  );
}
