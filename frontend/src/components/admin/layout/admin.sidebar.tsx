"use client";

import Layout from "antd/es/layout";
import Menu from "antd/es/menu";
import {
  AppstoreOutlined,
  UserOutlined,
  TagsOutlined,
  ShopOutlined,
  PictureOutlined,
  BarChartOutlined,
  BankOutlined,
  FileTextOutlined,
  ShoppingOutlined,
  TeamOutlined,
  AppstoreAddOutlined,
  CommentOutlined,
  SettingOutlined,
  LoginOutlined,
  LogoutOutlined,
} from "@ant-design/icons";

import { useAdminContext } from "@/library/admin.context";
import type { MenuProps } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import "../../../static/css/admin/admin.sidebar.css";

const { Sider } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

const AdminSideBar = () => {
  const { collapseMenu, isMobile, setCollapseMenu } = useAdminContext();
  const pathname = usePathname();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    if (isMobile) setCollapseMenu(false);
  }, [isMobile, pathname, setCollapseMenu]);

  // ===== ACTIVE ROUTE HANDLER (scalable)
  const getSelectedKey = () => {
    if (pathname.startsWith("/dashboard/users")) return ["users"];
    if (pathname.startsWith("/dashboard/categories")) return ["categories"];
    if (pathname.startsWith("/dashboard/products")) return ["products"];
    if (pathname.startsWith("/dashboard/stock-in")) return ["stock-in"];
    if (pathname.startsWith("/dashboard/stock-out")) return ["stock-out"];
    if (pathname.startsWith("/dashboard/coupons")) return ["coupons"];
    if (pathname.startsWith("/dashboard/pages")) return ["pages"];
    if (pathname.startsWith("/dashboard/reviews")) return ["reviews"];
    if (pathname.startsWith("/dashboard/invoices")) return ["invoices"];
    if (pathname.startsWith("/dashboard/settings")) return ["settings"];
    if (pathname.startsWith("/dashboard/orders/closed")) return ["orders-closed"];
    if (pathname.startsWith("/dashboard/orders")) return ["orders-active"];
    if (pathname.startsWith("/dashboard/stores")) return ["stores"];
    if (pathname.startsWith("/dashboard/media")) return ["media"];
    if (pathname.startsWith("/dashboard/analytics/sales")) return ["analytics-sales"];
    if (pathname.startsWith("/dashboard/analytics/products")) return ["analytics-products"];
    if (pathname.startsWith("/dashboard/analytics/customers")) return ["analytics-customers"];
    if (pathname.startsWith("/dashboard/analytics")) return ["analytics"];
    if (pathname === "/dashboard") return ["dashboard"];
    return [];
  };

  const items: MenuItem[] = [
    {
      key: "grp",
      label: "Quản trị",
      type: "group",
      children: [
        {
          key: "dashboard",
          label: <Link href="/dashboard">Tổng quan</Link>,
          icon: <AppstoreOutlined />,
        },

        // USERS
        {
          key: "users",
          label: <Link href="/dashboard/users">Người dùng</Link>,
          icon: <UserOutlined />,
        },

        // CATEGORIES (nested)
        {
          key: "categories",
          label: <Link href="/dashboard/categories">Danh mục</Link>,
          icon: <TagsOutlined />,
        },

        // PRODUCTS (nested)
        {
          key: "products",
          label: <Link href="/dashboard/products">Sản phẩm</Link>,
          icon: <TagsOutlined />,
        },
        {
          key: "stock-in",
          label: <Link href="/dashboard/stock-in">Nhập kho (Stock In)</Link>,
          icon: <LoginOutlined />,
        },
        {
          key: "stock-out",
          label: <Link href="/dashboard/stock-out">Xuất kho (Stock Out)</Link>,
          icon: <LogoutOutlined />,
        },
        {
          key: "coupons",
          label: <Link href="/dashboard/coupons">Mã giảm giá</Link>,
          icon: <TagsOutlined />,
        },
        {
          key: "pages",
          label: <Link href="/dashboard/pages">Trang và quyền truy cập</Link>,
          icon: <FileTextOutlined />,
        },
        {
          key: "reviews",
          label: <Link href="/dashboard/reviews">Đánh giá</Link>,
          icon: <CommentOutlined />,
        },
        {
          key: "invoices",
          label: <Link href="/dashboard/invoices">Hóa đơn</Link>,
          icon: <FileTextOutlined />,
        },

        // ORDERS
        {
          key: "orders",
          label: "Đơn hàng",
          icon: <ShopOutlined />,
          children: [
            {
              key: "orders-active",
              label: <Link href="/dashboard/orders">Đơn đang xử lý</Link>,
            },
            {
              key: "orders-closed",
              label: <Link href="/dashboard/orders/closed">Hoàn tất và đã hủy</Link>,
            },
          ],
        },

        {
          key: "stores",
          label: <Link href="/dashboard/stores">Cửa hàng và kho</Link>,
          icon: <BankOutlined />,
        },

        // MEDIA / IMAGES
        {
          key: "media",
          label: <Link href="/dashboard/uploads">Hình ảnh và phương tiện</Link>,
          icon: <PictureOutlined />,
        },

        // ANALYTICS
        {
          key: "analytics",
          label: <Link href="/dashboard/analytics">Phân tích</Link>,
          icon: <BarChartOutlined />,
          children: [
            {
              key: "analytics-sales",
              icon: <ShoppingOutlined />,
              label: <Link href="/dashboard/analytics/sales">Doanh thu</Link>,
            },
            {
              key: "analytics-products",
              icon: <AppstoreAddOutlined />,
              label: <Link href="/dashboard/analytics/products">Sản phẩm</Link>,
            },
            {
              key: "analytics-customers",
              icon: <TeamOutlined />,
              label: <Link href="/dashboard/analytics/customers">Khách hàng</Link>,
            },
          ],
        },
        {
          key: "settings",
          label: <Link href="/dashboard/settings">Cài đặt</Link>,
          icon: <SettingOutlined />,
        },
      ],
    },
  ];

  return (
    <Sider
      className="admin-sidebar"
      collapsed={collapseMenu && !isMobile}
      width={260}
    >
      <Menu mode="inline" selectedKeys={getSelectedKey()} items={items} />
    </Sider>
  );
};

export default AdminSideBar;
