import UsersContentStores from "@/components/users/content/users.content.stores";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Hệ thống cửa hàng",
  description:
    "Tìm hiểu hệ thống cửa hàng và trải nghiệm mua sắm kính mắt tại LYYS Store.",
  path: "/stores",
});

export default function StoresPage() {
  return <UsersContentStores />;
}
