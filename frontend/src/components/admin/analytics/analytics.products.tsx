"use client";

import { Card, Col, Row, Statistic, Table, Tag } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  AnalyticsError,
  AnalyticsLoading,
  AnalyticsProduct,
  categoryName,
  formatMoney,
  useAnalyticsData,
} from "./analytics.data";

const AnalyticsProducts = () => {
  const { data, loading, error } = useAnalyticsData();
  if (loading) return <AnalyticsLoading />;
  if (error || !data) return <AnalyticsError message={error || "Không có dữ liệu."} />;

  const active = data.products.filter((product) => product.status === "ACTIVE").length;
  const draft = data.products.filter((product) => product.status === "DRAFT").length;
  const inactive = data.products.filter((product) => product.status === "INACTIVE").length;
  const averagePrice = data.products.length
    ? data.products.reduce(
        (sum, product) => sum + Number(product.base_price ?? 0),
        0,
      ) / data.products.length
    : 0;
  const categoryCounts = new Map<string, number>();
  data.products.forEach((product) => {
    const category = categoryName(product.category_id);
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
  });
  const columns: ColumnsType<AnalyticsProduct> = [
    { title: "Sản phẩm", dataIndex: "name", key: "name" },
    { title: "Danh mục", key: "category", render: (_, product) => categoryName(product.category_id) },
    { title: "Trạng thái", dataIndex: "status", key: "status", render: (value) => <Tag color={value === "ACTIVE" ? "green" : value === "DRAFT" ? "gold" : "default"}>{({ ACTIVE: "Đang kinh doanh", DRAFT: "Bản nháp", INACTIVE: "Ngừng kinh doanh" } as Record<string, string>)[value] || "Không xác định"}</Tag> },
    { title: "Giá bán", dataIndex: "base_price", key: "base_price", align: "right", render: (value) => formatMoney(Number(value ?? 0)) },
    { title: "Ngày tạo", dataIndex: "createdAt", key: "createdAt", render: (value) => value ? new Date(value).toLocaleDateString("vi-VN") : "—" },
  ];

  return (
    <section className="analytics-page">
      <header className="analytics-heading">
        <div><span className="analytics-eyebrow">TÌNH HÌNH SẢN PHẨM</span><h1>Phân tích sản phẩm</h1><p>Tổng quan danh mục, cơ cấu sản phẩm và mức giá.</p></div>
      </header>
      <Row gutter={[16, 16]} className="analytics-kpis">
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Đang kinh doanh" value={active} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Bản nháp" value={draft} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Ngừng kinh doanh" value={inactive} /></Card></Col>
        <Col xs={24} sm={12} xl={6}><Card><Statistic title="Giá trung bình" value={averagePrice} formatter={(value) => formatMoney(Number(value))} /></Card></Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card title="Cơ cấu danh mục" className="analytics-card">
            {[...categoryCounts.entries()].sort((a, b) => b[1] - a[1]).map(([category, count]) => (
              <div className="analytics-breakdown-row" key={category}>
                <span>{category}</span><strong>{count}</strong>
                <div className="analytics-breakdown-track"><span style={{ width: `${(count / Math.max(1, data.products.length)) * 100}%` }} /></div>
              </div>
            ))}
            {!categoryCounts.size && <p className="analytics-empty">Chưa có sản phẩm trong danh mục.</p>}
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="Chi tiết sản phẩm" className="analytics-card">
            <Table
              rowKey="_id"
              columns={columns}
              dataSource={data.products}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              locale={{ emptyText: "Không tìm thấy sản phẩm." }}
              scroll={{ x: 680 }}
            />
          </Card>
        </Col>
      </Row>
    </section>
  );
};

export default AnalyticsProducts;
