import PoliciesContentPayment from "@/components/policies/policies.content.payment";
import { createPageMetadata } from "@/utils/seo";

export const metadata = createPageMetadata({
  title: "Chính sách thanh toán",
  description:
    "Tìm hiểu các phương thức và quy định thanh toán khi mua hàng tại LYYS Store.",
  path: "/policies/payment",
});

export default function PoliciesPaymentPage() {
  return <PoliciesContentPayment />;
}
