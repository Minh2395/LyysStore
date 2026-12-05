import NewsContent from "@/components/news/news.content";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Tin tức kính mắt",
  description:
    "Cập nhật tin tức, xu hướng và thông tin mới nhất về kính mắt tại LYYS Store.",
  path: "/news",
  keywords: ["tin kính mắt", "xu hướng kính mắt"],
});

export default function NewsPage() {
  return <NewsContent />;
}
