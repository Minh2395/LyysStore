import UsersHeader from "@/components/users/layout/users.header";
import UsersFooter from "@/components/users/layout/users.footer";
import { CartProvider } from "@/components/users/content/users.content.cart";
import PagePermissionGate from "@/components/users/content/page-permission-gate";

export default function UsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <UsersHeader />
      <main>
        <PagePermissionGate>{children}</PagePermissionGate>
      </main>
      <UsersFooter />
    </CartProvider>
  );
}
