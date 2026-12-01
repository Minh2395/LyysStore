"use client";

import { Card, Col, Row, Statistic, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  AnalyticsCustomer,
  AnalyticsError,
  AnalyticsLoading,
  useAnalyticsData,
} from "./analytics.data";

const AnalyticsCustomers = () => {
  const { data, loading, error } = useAnalyticsData();
  if (loading) return <AnalyticsLoading />;
  if (error || !data) return <AnalyticsError message={error || "Không có dữ liệu."} />;

  const active = data.customers.filter((customer) => customer.is_active !== false).length;
  const local = data.customers.filter((customer) => customer.account_type === "LOCAL").length;
  const google = data.customers.filter((customer) => customer.account_type === "GOOGLE").length;
  const columns: ColumnsType<AnalyticsCustomer> = [
    { title: "Họ và tên", dataIndex: "name", key: "name", render: (value) => value || "—" },
    { title: "Địa chỉ email", dataIndex: "email", key: "email", render: (value) => value || "—" },
    { title: "Vai trò", dataIndex: "role", key: "role", render: (value) => <Tag color={value === "ADMIN" ? "purple" : "blue"}>{value === "ADMIN" ? "Quản trị viên" : value === "STAFF" ? "Nhân viên" : "Khách hàng"}</Tag> },
    { title: "Loại tài khoản", dataIndex: "account_type", key: "account_type", render: (value) => ({ LOCAL: "Nội bộ", GOOGLE: "Google", FACEBOOK: "Facebook" } as Record<string, string>)[value] || "—" },
    { title: "Ngày tham gia", dataIndex: "createdAt", key: "createdAt", render: (value) => value ? new Date(value).toLocaleDateString("vi-VN") : "—" },
  ];

  return (
    <section className="analytics-page">
      <header className="analytics-heading">
        <div><span className="analytics-eyebrow">HỒ SƠ KHÁCH HÀNG</span><h1>Phân tích khách hàng</h1><p>Tình trạng tài khoản, nguồn đăng ký và danh sách khách hàng.</p></div>
      </header>
      <Row gutter={[16, 16]} className="analytics-kpis">
        <Col xs={24} sm={8}><Card><Statistic title="Khách hàng" value={data.customers.length} /></Card></Col>
        <Col xs={24} sm={8}><Card><Statistic title="Tài khoản đang hoạt động" value={active} /></Card></Col>
        <Col xs={24} sm={8}><Card><Statistic title="Tài khoản Google" value={google} suffix={`/ ${local} nội bộ`} /></Card></Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title="Nguồn tài khoản" className="analytics-card">
            {[["Nội bộ", local], ["Google", google], ["Facebook", data.customers.filter((customer) => customer.account_type === "FACEBOOK").length]].map(([label, count]) => (
              <div className="analytics-breakdown-row" key={label}>
                <span>{label}</span><strong>{count}</strong>
                <div className="analytics-breakdown-track"><span style={{ width: `${(Number(count) / Math.max(1, data.customers.length)) * 100}%` }} /></div>
              </div>
            ))}
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="Danh sách khách hàng" className="analytics-card">
            <Table
              rowKey="_id"
              columns={columns}
              dataSource={data.customers}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              locale={{ emptyText: "Không tìm thấy khách hàng." }}
              scroll={{ x: 680 }}
            />
          </Card>
        </Col>
      </Row>
    </section>
  );
};

export default AnalyticsCustomers;
