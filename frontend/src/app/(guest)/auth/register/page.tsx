import Register from "@/components/auth/register";
import { privatePageMetadata } from "@/utils/seo";

export const metadata = privatePageMetadata("Tạo tài khoản");

const RegisterPage = () => {
    return (
        <Register />
    )
}

export default RegisterPage;