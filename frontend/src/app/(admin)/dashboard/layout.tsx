"use client";

import AdminContent from "@/components/admin/layout/admin.content";
import AdminFooter from "@/components/admin/layout/admin.footer";
import AdminHeader from "@/components/admin/layout/admin.header";
import AdminSideBar from "@/components/admin/layout/admin.sidebar";
import { AdminContextProvider, useAdminContext } from "@/library/admin.context";
import { App, ConfigProvider, theme as antdTheme } from "antd";
import viVN from "antd/locale/vi_VN";

import "@/static/css/admin/admin.layout.css";

const AdminLayoutContent = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const { collapseMenu, isMobile, setCollapseMenu, theme } = useAdminContext();

  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        algorithm:
          theme === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      }}
    >
      <App>
        <div className="admin-layout" data-admin-theme={theme}>
          <div
            className={`admin-layout__sidebar ${collapseMenu ? "collapsed" : ""}`}
          >
            <AdminSideBar />
          </div>
          {isMobile && collapseMenu && (
            <button
              type="button"
              className="admin-layout__overlay"
              aria-label="Đóng menu điều hướng"
              onClick={() => setCollapseMenu(false)}
            />
          )}

          <div className={`admin-layout__main ${collapseMenu ? "collapsed" : ""}`}>
            <AdminHeader />
            <AdminContent>{children}</AdminContent>
            <AdminFooter />
          </div>
        </div>
      </App>
    </ConfigProvider>
  );
};

const AdminLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <AdminContextProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminContextProvider>
  );
};

export default AdminLayout;
