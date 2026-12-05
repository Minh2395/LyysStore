import UsersContent from "@/components/users/content/users.content.home";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Kính mắt thời trang và gọng kính",
  description:
    "Khám phá các mẫu kính mắt, gọng kính và bộ sưu tập mới tại LYYS Store.",
  path: "/home",
});

export default function HomePage() {
  return <UsersContent />;
}
