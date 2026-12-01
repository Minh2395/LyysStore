"use client";

import { Alert, Card, Col, Progress, Row } from "antd";
import AdminCard from "./admin.card";
import {
  AnalyticsError,
  AnalyticsLoading,
  AnalyticsOrder,
  formatMoney,
  localDateKey,
  useAnalyticsData,
} from "../analytics/analytics.data";

const getWeekSales = (orders: AnalyticsOrder[]) =>
  Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = localDateKey(date);
    const matching = orders.filter(
      (order) => order.createdAt?.slice(0, 10) === key,
    );
    return {
      date: key,
      label: date.toLocaleDateString("vi-VN", { weekday: "short" }),
      revenue: matching.reduce(
        (sum, order) => sum + Number(order.total ?? 0),
        0,
      ),
    };
  });

const AdminDashboardOverview = () => {
  const { data, loading, error } = useAnalyticsData();

  if (loading) return <AnalyticsLoading />;
  if (error || !data) return <AnalyticsError message={error || "Không có dữ liệu."} />;

  const revenue = data.orders.reduce(
    (sum, order) => sum + Number(order.total ?? 0),
    0,
  );
  const sales = getWeekSales(data.orders);
  const maxRevenue = Math.max(1, ...sales.map((day) => day.revenue));
  const productStatuses = [
    { label: "Đang kinh doanh", count: data.products.filter((item) => item.status === "ACTIVE").length, color: "#13a89e" },
    { label: "Bản nháp", count: data.products.filter((item) => item.status === "DRAFT").length, color: "#f0a43c" },
    { label: "Ngừng kinh doanh", count: data.products.filter((item) => item.status === "INACTIVE").length, color: "#8492a6" },
  ];

  return (
    <section className="admin-dashboard">
      <header className="admin-dashboard__heading">
        <div>
          <span>LYYS STORE · QUẢN TRỊ</span>
          <h1>Tổng quan</h1>
          <p>Tóm tắt tình hình hoạt động của cửa hàng.</p>
        </div>
        <div className="admin-dashboard__date">
          {new Date().toLocaleDateString("vi-VN", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </div>
      </header>

      <AdminCard
        items={[
          {
            title: "Tổng doanh thu",
            value: formatMoney(revenue),
            description: "Từ tất cả đơn hàng đã ghi nhận",
            tone: "teal",
          },
          {
            title: "Đơn hàng",
            value: data.orders.length,
            description: "Tổng số đơn hàng",
            tone: "blue",
          },
          {
            title: "Sản phẩm",
            value: data.products.length,
            description: `${productStatuses[0].count} sản phẩm đang kinh doanh`,
            tone: "violet",
          },
          {
            title: "Khách hàng",
            value: data.customers.length,
            description: "Tài khoản khách hàng đã đăng ký",
            tone: "orange",
          },
        ]}
      />

      {data.orders.length === 0 && (
        <Alert
          type="info"
          showIcon
          message="Chưa có dữ liệu doanh thu"
          description="Biểu đồ sẽ được cập nhật khi có đơn hàng."
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
          <Card title="Doanh thu · 7 ngày gần nhất" className="admin-dashboard__panel">
            <div className="admin-dashboard__chart">
              {sales.map((day) => (
                <div className="admin-dashboard__bar-column" key={day.date}>
                  <span>{formatMoney(day.revenue)}</span>
                  <div className="admin-dashboard__bar-track">
                    <i
                      style={{
                        height: `${Math.max(3, (day.revenue / maxRevenue) * 100)}%`,
                      }}
                    />
                  </div>
                  <small>{day.label}</small>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="Trạng thái sản phẩm" className="admin-dashboard__panel">
            {productStatuses.map((status) => (
              <div className="admin-dashboard__status" key={status.label}>
                <div>
                  <span>{status.label}</span>
                  <strong>{status.count}</strong>
                </div>
                <Progress
                  percent={
                    data.products.length
                      ? Math.round((status.count / data.products.length) * 100)
                      : 0
                  }
                  showInfo={false}
                  strokeColor={status.color}
                  trailColor="#edf1f6"
                  size="small"
                />
              </div>
            ))}
          </Card>
        </Col>
      </Row>
    </section>
  );
};

export default AdminDashboardOverview;
