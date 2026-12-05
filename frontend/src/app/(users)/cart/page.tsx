import UsersContentCart from "@/components/users/content/users.content.cart";
import { privatePageMetadata } from "@/utils/seo";

export const metadata = privatePageMetadata("Giỏ hàng");

export default function CartPage() {
  return <UsersContentCart />;
}
