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
} from "@ant-design/icons";

import { useAdminContext } from "@/library/admin.context";
import type { MenuProps } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "../../../static/css/admin/admin.sidebar.css";

const { Sider } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

const AdminSideBar = () => {
  const { collapseMenu } = useAdminContext();
  const pathname = usePathname();

  // ===== ACTIVE ROUTE HANDLER (scalable)
  const getSelectedKey = () => {
    if (pathname.startsWith("/dashboard/users")) return ["users"];
    if (pathname.startsWith("/dashboard/categories")) return ["categories"];
    if (pathname.startsWith("/dashboard/products")) return ["products"];
    if (pathname.startsWith("/dashboard/coupons")) return ["coupons"];
    if (pathname.startsWith("/dashboard/pages")) return ["pages"];
    if (pathname.startsWith("/dashboard/reviews")) return ["reviews"];
    if (pathname.startsWith("/dashboard/invoices")) return ["invoices"];
    if (pathname.startsWith("/dashboard/settings")) return ["settings"];
    if (pathname.startsWith("/dashboard/orders")) return ["orders"];
    if (pathname.startsWith("/dashboard/branches")) return ["branches"];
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

        // ORDERS (theo user)
        {
          key: "orders",
          label: "Đơn hàng",
          icon: <ShopOutlined />,
          children: [
            {
              key: "orders-list",
              label: <Link href="/dashboard/orders">Tất cả đơn hàng</Link>,
            },
            {
              key: "orders-by-user",
              label: <Link href="/dashboard/orders/user">Theo người dùng</Link>,
            },
          ],
        },

        // BRANCHES / STORES
        {
          key: "branches",
          label: <Link href="/dashboard/branches">Cửa hàng</Link>,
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
    <Sider className="admin-sidebar" collapsed={collapseMenu} width={260}>
      <Menu mode="inline" selectedKeys={getSelectedKey()} items={items} />
    </Sider>
  );
};

export default AdminSideBar;
