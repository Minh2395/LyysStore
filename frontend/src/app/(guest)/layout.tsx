import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Tài khoản | LYYS Store",
    template: "%s | LYYS Store",
  },
  robots: { index: false, follow: false },
};

export default function GuestLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
