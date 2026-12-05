import UsersContentAbout from "@/components/users/content/users.content.about";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Về chúng tôi",
  description:
    "Tìm hiểu hành trình, hệ thống cửa hàng và cộng đồng kính mắt của LYYS Store.",
  path: "/about",
  keywords: ["giới thiệu LYYS Store", "cửa hàng kính mắt"],
});

export default function AboutPage() {
  return <UsersContentAbout />;
}
