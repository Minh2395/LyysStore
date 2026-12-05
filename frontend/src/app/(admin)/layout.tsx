import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Quản trị hệ thống | LYYS Store",
    template: "%s | LYYS Store",
  },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
