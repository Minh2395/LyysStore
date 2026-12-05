import { privatePageMetadata } from "@/utils/seo";
import Verify from "@/components/auth/verify";

export const metadata = privatePageMetadata("Xác minh tài khoản");

const VerifyPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;

  return <Verify id={id} />;
};

export default VerifyPage;
