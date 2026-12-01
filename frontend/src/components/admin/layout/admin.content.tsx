"use client";

import { Layout } from "antd";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import "../../../static/css/admin/admin.content.css";

const AdminContent = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const { Content } = Layout;
  const pathname = usePathname();
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let active = true;
    let animation: { pause: () => void } | undefined;

    void import("animejs").then(({ default: anime }) => {
      if (!active || !wrapperRef.current) return;
      animation = anime({
        targets: wrapperRef.current.querySelectorAll(
          ".ant-card, .ant-table-wrapper, .admin-dashboard__heading, .analytics-heading, .admin-reviews-heading",
        ),
        opacity: [0, 1],
        translateY: [8, 0],
        delay: anime.stagger(35),
        duration: 280,
        easing: "easeOutQuad",
      });
    });

    return () => {
      active = false;
      animation?.pause();
    };
  }, [pathname]);

  return (
    <Content className="admin-content">
      <div className="admin-content__wrapper" ref={wrapperRef}>
        {children}
      </div>
    </Content>
  );
};

export default AdminContent;
