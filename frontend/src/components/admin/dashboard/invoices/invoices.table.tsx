"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Descriptions,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  notification,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
type PaymentMethod = "COD" | "BANK_TRANSFER" | "MOMO" | "VNPAY";

interface Invoice {
  _id: string;
  invoice_number: string;
  issued_at: string;
  subtotal: number;
  total: number;
  order?: {
    _id: string;
    order_code: string;
    discount: number;
    shipping_fee: number;
    items: Array<{
      product_name: string;
      quantity: number;
      unit_price: number;
      total_price: number;
    }>;
    payment?: {
      method: PaymentMethod;
      status: PaymentStatus;
    };
    customer?: { name: string; email: string };
  };
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/invoices`;
const methods: Array<{ value: PaymentMethod; label: string }> = [
  { value: "COD", label: "COD" },
  { value: "BANK_TRANSFER", label: "Chuyển khoản" },
  { value: "MOMO", label: "MoMo" },
  { value: "VNPAY", label: "VNPay" },
];
const statuses: Array<{ value: PaymentStatus; label: string }> = [
  { value: "PENDING", label: "Chờ thanh toán" },
  { value: "SUCCESS", label: "Đã thanh toán" },
  { value: "FAILED", label: "Thất bại" },
  { value: "REFUNDED", label: "Đã hoàn tiền" },
];

const formatMoney = (value: number) => `${Number(value || 0).toLocaleString("vi-VN")} ₫`;

export default function InvoicesTable() {
  const { data: session } = useSession();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | undefined>();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | undefined>();
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const accessToken = session?.access_token;

  const loadInvoices = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (paymentStatus) query.set("payment_status", paymentStatus);
      if (paymentMethod) query.set("payment_method", paymentMethod);
      const response = await sendRequest<{ data: Invoice[] }>({
        url: `${api}${query.size ? `?${query.toString()}` : ""}`,
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setInvoices(response.data);
    } catch (error) {
      notification.error({
        message: "Không thể tải hóa đơn",
        description:
          error instanceof Error ? error.message : "Yêu cầu tải hóa đơn thất bại.",
      });
    } finally {
      setLoading(false);
    }
  }, [accessToken, paymentMethod, paymentStatus]);

  useEffect(() => {
    void Promise.resolve().then(loadInvoices);
  }, [loadInvoices]);

  const updateStatus = async (invoice: Invoice, status: PaymentStatus) => {
    if (!session?.access_token || !invoice.order?.payment) return;
    setUpdatingId(invoice._id);
    try {
      await sendRequest({
        url: `${api}/${invoice._id}/payment-status`,
        method: "PATCH",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { payment_status: status },
      });
      setInvoices((current) =>
        current.map((item) =>
          item._id === invoice._id && item.order?.payment
            ? {
                ...item,
                order: {
                  ...item.order,
                  payment: { ...item.order.payment, status },
                },
              }
            : item,
        ),
      );
      notification.success({ message: "Đã cập nhật trạng thái thanh toán." });
    } catch (error) {
      notification.error({
        message: "Không thể cập nhật hóa đơn",
        description:
          error instanceof Error ? error.message : "Yêu cầu cập nhật thất bại.",
      });
    } finally {
      setUpdatingId("");
    }
  };

  const columns: ColumnsType<Invoice> = [
    { title: "Mã hóa đơn", dataIndex: "invoice_number", key: "invoice_number" },
    {
      title: "Khách hàng",
      key: "customer",
      render: (_: unknown, invoice) => (
        <div>
          <div>{invoice.order?.customer?.name || "—"}</div>
          <small>{invoice.order?.customer?.email || "—"}</small>
        </div>
      ),
    },
    { title: "Mã đơn", dataIndex: ["order", "order_code"], key: "order_code" },
    {
      title: "Thanh toán",
      key: "payment_method",
      render: (_: unknown, invoice) =>
        methods.find((method) => method.value === invoice.order?.payment?.method)?.label || "—",
    },
    {
      title: "Số tiền",
      dataIndex: "total",
      key: "total",
      render: (amount: number) => formatMoney(amount),
    },
    {
      title: "Trạng thái",
      key: "payment_status",
      render: (_: unknown, invoice) => {
        const status = invoice.order?.payment?.status;
        const colors: Record<PaymentStatus, string> = {
          PENDING: "gold",
          SUCCESS: "green",
          FAILED: "red",
          REFUNDED: "purple",
        };
        return status ? (
          <Tag color={colors[status]}>
            {statuses.find((item) => item.value === status)?.label}
          </Tag>
        ) : "—";
      },
    },
    {
      title: "Ngày phát hành",
      dataIndex: "issued_at",
      key: "issued_at",
      render: (date: string) => new Date(date).toLocaleString("vi-VN"),
    },
    {
      title: "Thao tác",
      key: "actions",
      render: (_: unknown, invoice) => (
        <Space>
          <Button type="link" onClick={() => setSelectedInvoice(invoice)}>
            Chi tiết
          </Button>
          <Select
            aria-label={`Cập nhật trạng thái ${invoice.invoice_number}`}
            value={invoice.order?.payment?.status}
            options={statuses}
            loading={updatingId === invoice._id}
            disabled={!invoice.order?.payment}
            onChange={(value: PaymentStatus) => void updateStatus(invoice, value)}
            style={{ width: 150 }}
          />
        </Space>
      ),
    },
  ];

  const detailOrder = selectedInvoice?.order;

  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
        <div>
          <h1>Quản lý hóa đơn</h1>
          <p>Theo dõi hóa đơn, phương thức và trạng thái thanh toán của khách hàng.</p>
        </div>
        <Button onClick={() => void loadInvoices()} loading={loading}>Làm mới</Button>
      </div>
      <Space wrap style={{ marginBottom: 16 }}>
        <Select
          allowClear
          placeholder="Lọc trạng thái thanh toán"
          value={paymentStatus}
          options={statuses}
          onChange={setPaymentStatus}
          style={{ width: 220 }}
        />
        <Select
          allowClear
          placeholder="Lọc phương thức"
          value={paymentMethod}
          options={methods}
          onChange={setPaymentMethod}
          style={{ width: 200 }}
        />
      </Space>
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={invoices}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        scroll={{ x: 1100 }}
        locale={{ emptyText: "Chưa có hóa đơn." }}
      />
      <Modal
        title={`Hóa đơn ${selectedInvoice?.invoice_number ?? ""}`}
        open={Boolean(selectedInvoice)}
        onCancel={() => setSelectedInvoice(null)}
        footer={null}
        width={680}
      >
        {selectedInvoice && detailOrder && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Đơn hàng">{detailOrder.order_code}</Descriptions.Item>
            <Descriptions.Item label="Khách hàng">
              {detailOrder.customer?.name} ({detailOrder.customer?.email})
            </Descriptions.Item>
            <Descriptions.Item label="Phương thức">
              {methods.find((item) => item.value === detailOrder.payment?.method)?.label}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái thanh toán">
              {statuses.find((item) => item.value === detailOrder.payment?.status)?.label}
            </Descriptions.Item>
            <Descriptions.Item label="Sản phẩm">
              {detailOrder.items.map((item, index) => (
                <div key={`${item.product_name}-${index}`}>
                  {item.product_name} × {item.quantity} — {formatMoney(item.total_price)}
                </div>
              ))}
            </Descriptions.Item>
            <Descriptions.Item label="Tạm tính">{formatMoney(selectedInvoice.subtotal)}</Descriptions.Item>
            <Descriptions.Item label="Giảm giá">{formatMoney(detailOrder.discount)}</Descriptions.Item>
            <Descriptions.Item label="Phí giao hàng">{formatMoney(detailOrder.shipping_fee)}</Descriptions.Item>
            <Descriptions.Item label="Tổng thanh toán">{formatMoney(selectedInvoice.total)}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </section>
  );
}
