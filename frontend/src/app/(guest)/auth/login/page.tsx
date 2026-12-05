import Login from "@/components/auth/login";
import { privatePageMetadata } from "@/utils/seo";

export const metadata = privatePageMetadata("Đăng nhập");

const LoginPage = () => {
  return <Login />;
};

export default LoginPage;
