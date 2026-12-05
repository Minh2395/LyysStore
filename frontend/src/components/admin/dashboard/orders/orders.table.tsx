"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Descriptions,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { TableColumnsType } from "antd";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "COMPLETED"
  | "CANCELLED";
type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";
type ShippingStatus = "PENDING" | "SHIPPING" | "DELIVERED" | "FAILED";
type OrderGroup = "active" | "closed";

interface OrderItem {
  product_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface OrderRecord {
  _id: string;
  order_code: string;
  user_id: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  shipping_status: ShippingStatus;
  address_snapshot: {
    receiver_name: string;
    phone: string;
    address_line: string;
  };
  createdAt: string;
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/orders`;
const allStatuses: Array<{ value: OrderStatus; label: string }> = [
  { value: "PENDING", label: "Chờ xác nhận" },
  { value: "CONFIRMED", label: "Đã xác nhận" },
  { value: "PROCESSING", label: "Đang xử lý" },
  { value: "COMPLETED", label: "Hoàn tất" },
  { value: "CANCELLED", label: "Đã hủy" },
];
const paymentStatuses: Array<{ value: PaymentStatus; label: string }> = [
  { value: "UNPAID", label: "Chưa thanh toán" },
  { value: "PAID", label: "Đã thanh toán" },
  { value: "REFUNDED", label: "Đã hoàn tiền" },
];
const shippingStatuses: Array<{ value: ShippingStatus; label: string }> = [
  { value: "PENDING", label: "Chờ giao" },
  { value: "SHIPPING", label: "Đang giao" },
  { value: "DELIVERED", label: "Đã giao" },
  { value: "FAILED", label: "Giao thất bại" },
];

const formatMoney = (value: number) =>
  `${Number(value || 0).toLocaleString("vi-VN")} ₫`;

function statusColor(status: OrderStatus) {
  switch (status) {
    case "PENDING":
      return "gold";
    case "CONFIRMED":
      return "blue";
    case "PROCESSING":
      return "cyan";
    case "COMPLETED":
      return "green";
    case "CANCELLED":
      return "red";
  }
}

export default function OrdersTable({ group }: { group: OrderGroup }) {
  const { data: session } = useSession();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [status, setStatus] = useState<OrderStatus>();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>();
  const [shippingStatus, setShippingStatus] = useState<ShippingStatus>();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const token = session?.access_token;
  const title =
    group === "active" ? "Đơn hàng đang xử lý" : "Đơn hàng hoàn tất và đã hủy";

  const load = useCallback(async () => {
    if (!token) return;
    const query = new URLSearchParams({ group });
    if (status) query.set("status", status);
    if (paymentStatus) query.set("payment_status", paymentStatus);
    if (shippingStatus) query.set("shipping_status", shippingStatus);
    if (search.trim()) query.set("search", search.trim());

    setLoading(true);
    try {
      const response = await sendRequest<{ data: OrderRecord[] }>({
        url: `${api}?${query.toString()}`,
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(response.data);
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Không thể tải đơn hàng.",
      );
    } finally {
      setLoading(false);
    }
  }, [group, paymentStatus, search, shippingStatus, status, token]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const updateStatus = async (order: OrderRecord, nextStatus: OrderStatus) => {
    if (!token || order.status === nextStatus) return;
    setUpdatingId(order._id);
    try {
      await sendRequest({
        url: `${api}/${order._id}`,
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: { status: nextStatus },
      });
      message.success(`Đã cập nhật đơn ${order.order_code}.`);
      setSelected((current) =>
        current?._id === order._id
          ? { ...current, status: nextStatus }
          : current,
      );
      await load();
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật trạng thái đơn hàng.",
      );
    } finally {
      setUpdatingId("");
    }
  };

  const columns: TableColumnsType<OrderRecord> = [
    { title: "Mã đơn", dataIndex: "order_code", key: "order_code" },
    {
      title: "Người mua",
      dataIndex: "user_id",
      key: "user_id",
      render: (id: string) => <Typography.Text copyable>{id}</Typography.Text>,
    },
    {
      title: "Tổng tiền",
      dataIndex: "total",
      key: "total",
      render: (total: number) => formatMoney(total),
      sorter: (left, right) => left.total - right.total,
    },
    {
      title: "Trạng thái đơn",
      dataIndex: "status",
      key: "status",
      render: (current: OrderStatus, order) => (
        <Select
          aria-label={`Trạng thái đơn ${order.order_code}`}
          value={current}
          options={allStatuses}
          loading={updatingId === order._id}
          onChange={(value: OrderStatus) => void updateStatus(order, value)}
          style={{ minWidth: 150 }}
        />
      ),
    },
    {
      title: "Thanh toán",
      dataIndex: "payment_status",
      key: "payment_status",
      render: (value: PaymentStatus) =>
        paymentStatuses.find((item) => item.value === value)?.label ?? value,
    },
    {
      title: "Giao hàng",
      dataIndex: "shipping_status",
      key: "shipping_status",
      render: (value: ShippingStatus) =>
        shippingStatuses.find((item) => item.value === value)?.label ?? value,
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (value: string) => new Date(value).toLocaleString("vi-VN"),
      sorter: (left, right) =>
        new Date(left.createdAt).getTime() -
        new Date(right.createdAt).getTime(),
      defaultSortOrder: "descend",
    },
    {
      title: "Chi tiết",
      key: "detail",
      render: (_, order) => (
        <Button type="link" onClick={() => setSelected(order)}>
          Xem đơn
        </Button>
      ),
    },
  ];

  return (
    <section>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h1>{title}</h1>
          <p>
            Lọc theo trạng thái, thanh toán hoặc giao hàng; cập nhật trạng thái
            đơn trực tiếp.
          </p>
        </div>
        <Button onClick={() => void load()} loading={loading}>
          Làm mới
        </Button>
      </header>
      <Space wrap style={{ marginBottom: 16 }}>
        <Input.Search
          allowClear
          placeholder="Mã đơn hoặc mã người mua"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          onSearch={setSearch}
          style={{ width: 260 }}
        />
        <Select
          allowClear
          placeholder="Trạng thái đơn"
          value={status}
          options={allStatuses.filter((option) =>
            group === "active"
              ? ["PENDING", "CONFIRMED", "PROCESSING"].includes(option.value)
              : ["COMPLETED", "CANCELLED"].includes(option.value),
          )}
          onChange={setStatus}
          style={{ width: 190 }}
        />
        <Select
          allowClear
          placeholder="Thanh toán"
          value={paymentStatus}
          options={paymentStatuses}
          onChange={setPaymentStatus}
          style={{ width: 180 }}
        />
        <Select
          allowClear
          placeholder="Giao hàng"
          value={shippingStatus}
          options={shippingStatuses}
          onChange={setShippingStatus}
          style={{ width: 180 }}
        />
      </Space>
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={orders}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        scroll={{ x: 1100 }}
        locale={{ emptyText: "Không có đơn hàng phù hợp." }}
      />
      <Modal
        title={`Đơn hàng ${selected?.order_code ?? ""}`}
        open={Boolean(selected)}
        onCancel={() => setSelected(null)}
        footer={null}
        width={720}
      >
        {selected && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Trạng thái">
              <Tag color={statusColor(selected.status)}>
                {
                  allStatuses.find((item) => item.value === selected.status)
                    ?.label
                }
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Người mua">
              {selected.user_id}
            </Descriptions.Item>
            <Descriptions.Item label="Người nhận">
              {selected.address_snapshot.receiver_name} ·{" "}
              {selected.address_snapshot.phone}
            </Descriptions.Item>
            <Descriptions.Item label="Địa chỉ giao hàng">
              {selected.address_snapshot.address_line}
            </Descriptions.Item>
            <Descriptions.Item label="Sản phẩm">
              {selected.items.map((item, index) => (
                <div key={`${item.sku}-${index}`}>
                  {item.product_name} ({item.sku}) × {item.quantity} —{" "}
                  {formatMoney(item.total_price)}
                </div>
              ))}
            </Descriptions.Item>
            <Descriptions.Item label="Tạm tính">
              {formatMoney(selected.subtotal)}
            </Descriptions.Item>
            <Descriptions.Item label="Giảm giá">
              {formatMoney(selected.discount)}
            </Descriptions.Item>
            <Descriptions.Item label="Phí giao hàng">
              {formatMoney(selected.shipping_fee)}
            </Descriptions.Item>
            <Descriptions.Item label="Tổng thanh toán">
              {formatMoney(selected.total)}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </section>
  );
}
