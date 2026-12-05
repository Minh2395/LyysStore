import PoliciesContentCustomer from "@/components/policies/policies.content.customer";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Chính sách khách hàng",
  description:
    "Thông tin chăm sóc và hỗ trợ khách hàng khi mua sắm tại LYYS Store.",
  path: "/policies/customer",
});

export default function PoliciesCustomerPage() {
  return <PoliciesContentCustomer />;
}
