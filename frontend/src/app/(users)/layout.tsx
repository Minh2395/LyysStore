import type { Metadata } from "next";
import UsersHeader from "@/components/users/layout/users.header";
import UsersFooter from "@/components/users/layout/users.footer";
import { CartProvider } from "@/components/users/content/users.content.cart";
import { WishlistProvider } from "@/components/users/content/users.content.wishlist";

export const metadata: Metadata = {
  title: {
    default: "Kính mắt thời trang | LYYS Store",
    template: "%s | LYYS Store",
  },
  description:
    "Khám phá kính mắt, gọng kính và phụ kiện được tuyển chọn tại LYYS Store.",
};

export default function UsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <WishlistProvider>
        <UsersHeader />
        <main>{children}</main>
        <UsersFooter />
      </WishlistProvider>
    </CartProvider>
  );
}
