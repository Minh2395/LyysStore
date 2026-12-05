import WishlistPageContent from "@/components/users/content/users.content.wishlist";
import { privatePageMetadata } from "@/utils/seo";

export const metadata = privatePageMetadata("Sản phẩm yêu thích");

export default function WishlistPage() {
  return <WishlistPageContent />;
}
