"use client";

import { Card, Col, Row } from "antd";

interface IAdminCardItem {
  title: string;
  value: string | number;
  description?: string;
  tone?: "teal" | "blue" | "violet" | "orange";
}

interface Props {
  items?: IAdminCardItem[];
}

const AdminCard = ({ items = [] }: Props) => {
  return (
    <Row gutter={[16, 16]}>
      {items.map((item, index) => (
        <Col key={index} xs={24} sm={12} md={8} lg={6}>
          <Card
            bordered={false}
            className={`admin-metric-card admin-metric-card--${item.tone ?? "blue"}`}
          >
            <h3>{item.title}</h3>
            <strong>{item.value}</strong>
            {item.description && <p>{item.description}</p>}
          </Card>
        </Col>
      ))}
    </Row>
  );
};

export default AdminCard;
