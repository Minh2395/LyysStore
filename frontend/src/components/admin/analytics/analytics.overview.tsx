"use client";

import Link from "next/link";
import { Card, Col, Row, Statistic, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  AnalyticsError,
  AnalyticsLoading,
  AnalyticsOrder,
  categoryName,
  formatMoney,
  localDateKey,
  useAnalyticsData,
} from "./analytics.data";

const lastSevenDays = (orders: AnalyticsOrder[]) =>
  Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = localDateKey(date);
    const dayOrders = orders.filter(
      (order) => order.createdAt?.slice(0, 10) === key,
    );
    return {
      key,
      label: date.toLocaleDateString("vi-VN", { weekday: "short" }),
      revenue: dayOrders.reduce((sum, order) => sum + Number(order.total ?? 0), 0),
      count: dayOrders.length,
    };
  });

const AnalyticsOverview = () => {
  const { data, loading, error } = useAnalyticsData();
  if (loading) return <AnalyticsLoading />;
  if (error || !data) return <AnalyticsError message={error || "Không có dữ liệu."} />;

  const activeProducts = data.products.filter(
    (product) => product.status === "ACTIVE",
  ).length;
  const revenue = data.orders.reduce(
    (sum, order) => sum + Number(order.total ?? 0),
    0,
  );
  const week = lastSevenDays(data.orders);
  const maxRevenue = Math.max(1, ...week.map((day) => day.revenue));
  const categoryTotals = new Map<string, number>();
  data.products.forEach((product) => {
    const name = categoryName(product.category_id);
    categoryTotals.set(name, (categoryTotals.get(name) ?? 0) + 1);
  });
  const topCategories = [...categoryTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const columns: ColumnsType<AnalyticsOrder> = [
    { title: "Mã đơn hàng", dataIndex: "order_code", key: "order_code", render: (value, row) => value || row._id },
    { title: "Số mặt hàng", key: "items", render: (_, row) => row.items?.length ?? 0 },
    { title: "Trạng thái", dataIndex: "status", key: "status", render: (value) => <Tag color="blue">{({ PENDING: "Chờ xử lý", CONFIRMED: "Đã xác nhận", PROCESSING: "Đang xử lý", COMPLETED: "Hoàn tất", CANCELLED: "Đã hủy" } as Record<string, string>)[value] || "Chưa xác định"}</Tag> },
    { title: "Tổng tiền", dataIndex: "total", key: "total", align: "right", render: (value) => formatMoney(Number(value ?? 0)) },
  ];

  return (
    <section className="analytics-page">
      <header className="analytics-heading">
        <div>
          <span className="analytics-eyebrow">HIỆU QUẢ KINH DOANH</span>
          <h1>Tổng quan phân tích</h1>
          <p>Các chỉ số kinh doanh chính và hoạt động gần đây.</p>
        </div>
        <nav className="analytics-links" aria-label="Các mục phân tích">
          <Link href="/dashboard/analytics/sales">Doanh thu</Link>
          <Link href="/dashboard/analytics/products">Sản phẩm</Link>
          <Link href="/dashboard/analytics/customers">Khách hàng</Link>
        </nav>
      </header>

      <Row gutter={[16, 16]} className="analytics-kpis">
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Tổng doanh thu" value={revenue} formatter={(value) => formatMoney(Number(value))} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Đơn hàng" value={data.orders.length} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Sản phẩm đang kinh doanh" value={activeProducts} suffix={`/ ${data.products.length}`} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Khách hàng" value={data.customers.length} /></Card></Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <Card title="Doanh thu · 7 ngày gần nhất" className="analytics-card">
            <div className="analytics-bar-chart" role="img" aria-label="Doanh thu từng ngày trong 7 ngày gần nhất">
              {week.map((day) => (
                <div className="analytics-bar-column" key={day.key}>
                  <strong>{formatMoney(day.revenue)}</strong>
                  <div className="analytics-bar-track">
                    <span style={{ height: `${Math.max(4, (day.revenue / maxRevenue) * 100)}%` }} />
                  </div>
                  <span>{day.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} xl={9}>
          <Card title="Danh mục sản phẩm" className="analytics-card">
            {topCategories.length ? topCategories.map(([name, count]) => (
              <div className="analytics-breakdown-row" key={name}>
                <span>{name}</span><strong>{count}</strong>
                <div className="analytics-breakdown-track">
                  <span style={{ width: `${(count / Math.max(1, data.products.length)) * 100}%` }} />
                </div>
              </div>
            )) : <p className="analytics-empty">Chưa có dữ liệu sản phẩm.</p>}
          </Card>
        </Col>
      </Row>

      <Card
        title="Đơn hàng gần đây"
        extra={<Link href="/dashboard/analytics/sales">Xem chi tiết doanh thu</Link>}
        className="analytics-card"
      >
        <Table
          rowKey="_id"
          size="middle"
          columns={columns}
          dataSource={[...data.orders].slice(0, 6)}
          pagination={false}
          locale={{ emptyText: "Chưa có đơn hàng nào." }}
          scroll={{ x: 560 }}
        />
      </Card>
    </section>
  );
};

export default AnalyticsOverview;
