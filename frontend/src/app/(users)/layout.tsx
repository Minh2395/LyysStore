import UsersHeader from "@/components/users/layout/users.header";
import UsersFooter from "@/components/users/layout/users.footer";
import { CartProvider } from "@/components/users/content/users.content.cart";
import { WishlistProvider } from "@/components/users/content/users.content.wishlist";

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
