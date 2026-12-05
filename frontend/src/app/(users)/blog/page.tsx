import BlogContent from "@/components/blog/blog.content";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Tạp chí kính mắt và phong cách",
  description:
    "Câu chuyện thương hiệu, cẩm nang chọn kính và cảm hứng phong cách từ LYYS Store.",
  path: "/blog",
  keywords: ["cẩm nang kính mắt", "phong cách thời trang"],
});

export default function BlogPage() {
  return <BlogContent />;
}
