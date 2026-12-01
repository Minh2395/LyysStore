"use client";

import { Card, Col, Row, Statistic, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  AnalyticsError,
  AnalyticsLoading,
  AnalyticsOrder,
  formatMoney,
  useAnalyticsData,
} from "./analytics.data";

const lastFourteenDays = (orders: AnalyticsOrder[]) =>
  Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (13 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const revenue = orders
      .filter(
        (order) =>
          order.createdAt?.slice(0, 10) === key &&
          order.status !== "CANCELLED",
      )
      .reduce((sum, order) => sum + Number(order.total ?? 0), 0);
    return {
      key,
      label: date.toLocaleDateString("vi-VN", { day: "numeric" }),
      revenue,
    };
  });

const AnalyticsSales = () => {
  const { data, loading, error } = useAnalyticsData();
  if (loading) return <AnalyticsLoading />;
  if (error || !data) return <AnalyticsError message={error || "Không có dữ liệu."} />;

  const validOrders = data.orders.filter((order) => order.status !== "CANCELLED");
  const grossSales = validOrders.reduce(
    (sum, order) => sum + Number(order.total ?? 0),
    0,
  );
  const paidSales = data.orders
    .filter((order) => order.payment_status === "PAID")
    .reduce((sum, order) => sum + Number(order.total ?? 0), 0);
  const averageOrderValue = validOrders.length
    ? grossSales / validOrders.length
    : 0;
  const cancelledOrders = data.orders.filter(
    (order) => order.status === "CANCELLED",
  ).length;
  const cancellationRate = data.orders.length
    ? Math.round((cancelledOrders / data.orders.length) * 100)
    : 0;
  const revenueDays = lastFourteenDays(data.orders);
  const maxDailyRevenue = Math.max(1, ...revenueDays.map((day) => day.revenue));
  const statusCounts = new Map<string, number>();
  data.orders.forEach((order) => {
    const status = order.status || "UNKNOWN";
    statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1);
  });
  const orderStatusLabels: Record<string, string> = {
    PENDING: "Chờ xử lý",
    CONFIRMED: "Đã xác nhận",
    PROCESSING: "Đang xử lý",
    COMPLETED: "Hoàn tất",
    CANCELLED: "Đã hủy",
  };
  const paymentStatusLabels: Record<string, string> = {
    PAID: "Đã thanh toán",
    UNPAID: "Chưa thanh toán",
    REFUNDED: "Đã hoàn tiền",
  };
  const columns: ColumnsType<AnalyticsOrder> = [
    { title: "Mã đơn hàng", dataIndex: "order_code", key: "order_code", render: (value, row) => value || row._id },
    { title: "Ngày tạo", dataIndex: "createdAt", key: "createdAt", render: (value) => value ? new Date(value).toLocaleDateString("vi-VN") : "—" },
    { title: "Số mặt hàng", key: "items", render: (_, row) => row.items?.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0) ?? 0 },
    { title: "Thanh toán", dataIndex: "payment_status", key: "payment_status", render: (value) => <Tag color={value === "PAID" ? "green" : "gold"}>{paymentStatusLabels[value] || "Chưa xác định"}</Tag> },
    { title: "Trạng thái", dataIndex: "status", key: "status", render: (value) => <Tag color="blue">{orderStatusLabels[value] || "Chưa xác định"}</Tag> },
    { title: "Tổng tiền", dataIndex: "total", key: "total", align: "right", render: (value) => formatMoney(Number(value ?? 0)) },
  ];

  return (
    <section className="analytics-page">
      <header className="analytics-heading">
        <div><span className="analytics-eyebrow">DOANH THU VÀ ĐƠN HÀNG</span><h1>Phân tích doanh thu</h1><p>Số lượng đơn, hiệu quả thanh toán và chi tiết giao dịch.</p></div>
      </header>
      <Row gutter={[16, 16]} className="analytics-kpis">
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Tổng doanh thu (không tính đơn đã hủy)" value={grossSales} formatter={(value) => formatMoney(Number(value))} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Doanh thu đã thanh toán" value={paidSales} formatter={(value) => formatMoney(Number(value))} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Giá trị đơn hàng trung bình" value={averageOrderValue} formatter={(value) => formatMoney(Number(value))} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Tỷ lệ đơn hàng bị hủy" value={cancellationRate} suffix="%" /></Card></Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title="Doanh thu từng ngày · 14 ngày gần nhất" className="analytics-card">
            <div className="analytics-bar-chart analytics-bar-chart--fourteen" role="img" aria-label="Doanh thu từng ngày trong 14 ngày gần nhất">
              {revenueDays.map((day) => (
                <div className="analytics-bar-column" key={day.key}>
                  <strong>{formatMoney(day.revenue)}</strong>
                  <div className="analytics-bar-track">
                    <span style={{ height: `${Math.max(4, (day.revenue / maxDailyRevenue) * 100)}%` }} />
                  </div>
                  <span>{day.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Đơn hàng theo trạng thái" className="analytics-card">
            {[...statusCounts.entries()].map(([status, count]) => (
              <div className="analytics-breakdown-row" key={status}>
                <span>{orderStatusLabels[status] || "Chưa xác định"}</span><strong>{count}</strong>
                <div className="analytics-breakdown-track"><span style={{ width: `${(count / Math.max(1, data.orders.length)) * 100}%` }} /></div>
              </div>
            ))}
            {!statusCounts.size && <p className="analytics-empty">Chưa có đơn hàng nào.</p>}
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="Giao dịch" className="analytics-card">
            <Table
              rowKey="_id"
              columns={columns}
              dataSource={data.orders}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              locale={{ emptyText: "Chưa có đơn hàng nào." }}
              scroll={{ x: 760 }}
            />
          </Card>
        </Col>
      </Row>
    </section>
  );
};

export default AnalyticsSales;
