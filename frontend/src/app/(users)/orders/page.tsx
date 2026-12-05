import UsersContentOrders from "@/components/users/content/users.content.orders";
import { privatePageMetadata } from "@/utils/seo";

export const metadata = privatePageMetadata("Đơn hàng của tôi");

export default function UsersOrdersPage() {
  return <UsersContentOrders />;
}
