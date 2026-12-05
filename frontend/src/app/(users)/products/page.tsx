import UsersContentProducts from "@/components/products/content/products.content.allProducts";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Cửa hàng kính mắt",
  description:
    "Mua kính mắt, kính mát và gọng kính được tuyển chọn tại LYYS Store.",
  path: "/products",
  keywords: ["mua kính mắt", "kính mát", "gọng kính"],
});

export default function ProductsPage() {
  return <UsersContentProducts />;
}
