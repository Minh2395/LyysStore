"use client";
import { Layout } from "antd";

const AdminFooter = () => {
  const { Footer } = Layout;

  const currentYear = new Date().getFullYear();

  return (
    <>
      <Footer style={{ textAlign: "center" }}>
        LyysStore ©{currentYear} · Bản quyền thuộc @lyysstore
      </Footer>
    </>
  );
};

export default AdminFooter;
