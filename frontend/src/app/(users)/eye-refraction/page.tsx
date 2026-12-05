import EyeRefractionContent from "@/components/eye-refraction/eyeRefraction.content";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Đo và tìm hiểu tật khúc xạ mắt",
  description:
    "Thông tin hữu ích về tật khúc xạ và lựa chọn kính phù hợp tại LYYS Store.",
  path: "/eye-refraction",
});

export default function EyeRefractionContentPage() {
  return <EyeRefractionContent />;
}
