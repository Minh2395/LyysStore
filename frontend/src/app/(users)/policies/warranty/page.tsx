import PoliciesContentWarranty from "@/components/policies/policies.content.warranty";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Chính sách bảo hành",
  description:
    "Tìm hiểu điều kiện và quy trình bảo hành sản phẩm tại LYYS Store.",
  path: "/policies/warranty",
});

export default function WarrantyPolicyPage() {
  return <PoliciesContentWarranty />;
}
