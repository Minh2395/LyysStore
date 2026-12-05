import PoliciesContentShipping from "@/components/policies/policies.content.shipping";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Chính sách giao hàng",
  description:
    "Thông tin thời gian, phạm vi và quy định giao hàng của LYYS Store.",
  path: "/policies/shipping",
});

export default function ShippingPolicies() {
  return <PoliciesContentShipping />;
}
