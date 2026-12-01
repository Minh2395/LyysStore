"use client";

import { useEffect, useState } from "react";
import { Button, Result, Spin } from "antd";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

type GateState = "checking" | "allowed" | "denied" | "error";
const backend = process.env.NEXT_PUBLIC_BACKEND_URL;

export default function PagePermissionGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [state, setState] = useState<GateState>("checking");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (status === "loading") return;
    let active = true;
    const check = async () => {
      setState("checking");
      try {
        const slug = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
        const policyResponse = await fetch(
          `${backend}/api/v1/pages/access-policy?slug=${encodeURIComponent(slug)}`,
          { cache: "no-store" },
        );
        if (!policyResponse.ok) throw new Error("Could not check page access policy");
        const policyPayload = await policyResponse.json();
        if (!policyPayload?.data?.restricted) {
          if (active) setState("allowed");
          return;
        }
        if (status !== "authenticated" || !session?.access_token) {
          if (active) setState("denied");
          return;
        }
        const accessResponse = await fetch(
          `${backend}/api/v1/pages/access-check?slug=${encodeURIComponent(slug)}`,
          {
            headers: { Authorization: `Bearer ${session.access_token}` },
            cache: "no-store",
          },
        );
        if (active) setState(accessResponse.ok ? "allowed" : "denied");
      } catch {
        if (active) setState("error");
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, [pathname, retry, session?.access_token, status]);

  if (state === "checking") return <Spin style={{ display: "block", margin: "64px auto" }} />;
  if (state === "denied") {
    return (
      <Result
        status="403"
        title="Không có quyền truy cập"
        extra={
          status === "unauthenticated" ? (
            <Button type="primary" onClick={() => router.push("/auth/login")}>Đăng nhập</Button>
          ) : undefined
        }
      />
    );
  }
  if (state === "error") {
    return (
      <Result
        status="error"
        title="Không thể kiểm tra quyền truy cập"
        extra={<Button onClick={() => setRetry((value) => value + 1)}>Thử lại</Button>}
      />
    );
  }
  return children;
}
