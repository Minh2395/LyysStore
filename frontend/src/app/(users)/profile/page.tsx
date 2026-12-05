import UsersContentProfile from "@/components/users/content/users.content.profile";
import { privatePageMetadata } from "@/utils/seo";

export const metadata = privatePageMetadata("Thông tin tài khoản");

export default function ProfilePage() {
  return <UsersContentProfile />;
}
