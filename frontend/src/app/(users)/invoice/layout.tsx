import { privatePageMetadata } from "@/utils/seo";

export const metadata = privatePageMetadata("Hóa đơn");

export default function InvoiceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
