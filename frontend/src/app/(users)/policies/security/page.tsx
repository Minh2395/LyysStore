import PoliciesContentSecurity from "@/components/policies/policies.content.security";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Chính sách bảo mật",
  description:
    "Thông tin về cách LYYS Store bảo vệ dữ liệu và quyền riêng tư của khách hàng.",
  path: "/policies/security",
});

export default function PoliciesSecurityPage() {
  return <PoliciesContentSecurity />;
}
