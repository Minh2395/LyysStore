"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Alert, Card, Spin, Tag, Typography } from "antd";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";
import "@/static/css/users/users.content.invoice.css";

const { Title, Text } = Typography;

interface InvoiceDetails {
  _id: string;
  invoice_number: string;
  issued_at: string;
  subtotal: number;
  total: number;
  order?: {
    order_code: string;
    discount: number;
    shipping_fee: number;
    items: Array<{
      product_name: string;
      quantity: number;
      unit_price: number;
      total_price: number;
    }>;
    address_snapshot: {
      receiver_name: string;
      phone: string;
      address_line: string;
    };
    payment?: {
      method: "COD" | "BANK_TRANSFER" | "MOMO" | "VNPAY";
      status: string;
    };
  };
}

const money = (value: number) => `${Number(value || 0).toLocaleString("vi-VN")} ₫`;

export default function InvoiceConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session, status } = useSession();
  const [invoice, setInvoice] = useState<InvoiceDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status !== "authenticated" || !session?.access_token) return;

    let active = true;
    void sendRequest<{ data: InvoiceDetails }>({
      url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/invoices/${encodeURIComponent(id)}`,
      method: "GET",
      headers: { Authorization: `Bearer ${session.access_token}` },
      nextOption: { cache: "no-store" },
    })
      .then((response) => {
        if (active) setInvoice(response.data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Không thể tải hóa đơn.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, session?.access_token, status]);

  const qrUrl = useMemo(() => {
    if (!invoice?.order?.payment) return "";
    const { method } = invoice.order.payment;
    if (method === "COD") return "";

    const reference = invoice.invoice_number;
    const amount = Math.round(invoice.total);
    const bankId = process.env.NEXT_PUBLIC_VIETQR_BANK_ID;
    const accountNumber = process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NUMBER;
    const accountName = process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NAME;
    const momoPaymentUrl = process.env.NEXT_PUBLIC_MOMO_PAYMENT_URL;
    if (method === "BANK_TRANSFER" && bankId && accountNumber) {
      const bankUrl = new URL(
        `https://img.vietqr.io/image/${encodeURIComponent(bankId)}-${encodeURIComponent(accountNumber)}-compact2.png`,
      );
      bankUrl.searchParams.set("amount", String(amount));
      bankUrl.searchParams.set("addInfo", reference);
      if (accountName) bankUrl.searchParams.set("accountName", accountName);
      return bankUrl.toString();
    }

    let paymentPayload: string;
    if (method === "MOMO" && momoPaymentUrl) {
      const paymentUrl = new URL(momoPaymentUrl);
      paymentUrl.searchParams.set("amount", String(amount));
      paymentUrl.searchParams.set("orderId", invoice.order.order_code);
      paymentUrl.searchParams.set("orderInfo", reference);
      paymentPayload = paymentUrl.toString();
    } else {
      paymentPayload = [
        `LYYS_STORE_PAYMENT:${method}`,
        `INVOICE:${reference}`,
        `ORDER:${invoice.order.order_code}`,
        `AMOUNT_VND:${amount}`,
        `TRANSFER_REFERENCE:${reference}`,
      ].join("|");
    }

    const qrUrl = new URL("https://api.qrserver.com/v1/create-qr-code/");
    qrUrl.searchParams.set("size", "260x260");
    qrUrl.searchParams.set("margin", "8");
    qrUrl.searchParams.set("data", paymentPayload);
    return qrUrl.toString();
  }, [invoice]);

  if (status === "loading") {
    return <Spin className="invoice-loading" size="large" />;
  }
  if (status !== "authenticated" || !session?.access_token) {
    return (
      <main className="invoice-page">
        <Alert
          type="warning"
          showIcon
          message="Vui lòng đăng nhập để xem hóa đơn."
        />
      </main>
    );
  }
  if (loading) {
    return <Spin className="invoice-loading" size="large" />;
  }
  if (error || !invoice) {
    return (
      <main className="invoice-page">
        <Alert type="error" showIcon message="Không thể hiển thị hóa đơn" description={error} />
      </main>
    );
  }

  const order = invoice.order;
  const method = order?.payment?.method;
  const isCod = method === "COD";

  return (
    <main className="invoice-page">
      <section className={`invoice-confirmation${isCod ? " is-cod" : " is-digital"}`}>
        <div className="invoice-confirmation__intro">
          <Tag color={isCod ? "green" : "magenta"}>
            {isCod ? "ĐẶT HÀNG THÀNH CÔNG" : "CHỜ THANH TOÁN"}
          </Tag>
          <Title level={1}>
            {isCod ? "Cảm ơn quý khách đã mua hàng!" : "Hoàn tất thanh toán"}
          </Title>
          <Text type="secondary">
            {isCod
              ? "Đơn hàng đã được ghi nhận. Quý khách thanh toán khi nhận hàng."
              : "Quét mã QR hoặc nhập thông tin chuyển khoản bên dưới để thanh toán."}
          </Text>
        </div>

        {!isCod && (
          <div className="invoice-payment-frame">
            <div className="invoice-payment-frame__brand">
              <span className="invoice-payment-frame__logo">M</span>
              <div>
                <strong>{method === "MOMO" ? "MoMo" : "Thanh toán QR"}</strong>
                <small>LYYS STORE · THANH TOÁN AN TOÀN</small>
              </div>
            </div>
            <div className="invoice-qr">
              <Image
                src={qrUrl}
                alt={`Mã QR thanh toán hóa đơn ${invoice.invoice_number}`}
                width={260}
                height={260}
                unoptimized
              />
            </div>
            <Text type="secondary">Số tiền cần thanh toán</Text>
            <strong className="invoice-payment-amount">{money(invoice.total)}</strong>
            <div className="invoice-transfer-reference">
              <Text type="secondary">Nội dung chuyển khoản</Text>
              <strong>{invoice.invoice_number}</strong>
            </div>
            {method === "BANK_TRANSFER" &&
              (!process.env.NEXT_PUBLIC_VIETQR_BANK_ID ||
                !process.env.NEXT_PUBLIC_VIETQR_ACCOUNT_NUMBER) && (
                <Text className="invoice-payment-note">
                  Mã QR hiện chứa mã hóa đơn và số tiền. Vui lòng cấu hình tài khoản VietQR để tạo mã thanh toán ngân hàng có thể quét.
                </Text>
              )}
            {method === "MOMO" &&
              (process.env.NEXT_PUBLIC_MOMO_PAYMENT_URL ? (
                <Text className="invoice-payment-note">
                  Quét mã trong ứng dụng MoMo để thanh toán hóa đơn này.
                </Text>
              ) : (
              <Text className="invoice-payment-note">
                Mã QR chứa mã hóa đơn và số tiền để đối soát. Cấu hình cổng thanh toán MoMo để tạo QR có thể xử lý thanh toán.
              </Text>
              ))}
          </div>
        )}

        <Card className="invoice-summary" bordered={false}>
          <div className="invoice-summary__heading">
            <div>
              <Text type="secondary">MÃ HÓA ĐƠN</Text>
              <Title level={4}>{invoice.invoice_number}</Title>
            </div>
            <div className="invoice-summary__order">
              <Text type="secondary">MÃ ĐƠN HÀNG</Text>
              <strong>{order?.order_code}</strong>
            </div>
          </div>
          <div className="invoice-items">
            {(order?.items ?? []).map((item, index) => (
              <div className="invoice-item" key={`${item.product_name}-${index}`}>
                <span>{item.product_name} × {item.quantity}</span>
                <strong>{money(item.total_price)}</strong>
              </div>
            ))}
          </div>
          <div className="invoice-total-row">
            <span>Tạm tính</span><span>{money(invoice.subtotal)}</span>
          </div>
          <div className="invoice-total-row">
            <span>Giảm giá</span><span>-{money(order?.discount ?? 0)}</span>
          </div>
          <div className="invoice-total-row">
            <span>Phí giao hàng</span><span>{money(order?.shipping_fee ?? 0)}</span>
          </div>
          <div className="invoice-total-row invoice-total-row--grand">
            <strong>Tổng thanh toán</strong><strong>{money(invoice.total)}</strong>
          </div>
          <div className="invoice-delivery">
            <Text type="secondary">Người nhận: {order?.address_snapshot?.receiver_name}</Text>
            <Text type="secondary">Điện thoại: {order?.address_snapshot?.phone}</Text>
            <Text type="secondary">Địa chỉ: {order?.address_snapshot?.address_line}</Text>
          </div>
        </Card>
        <Link className="invoice-back-link" href="/products">Tiếp tục mua sắm</Link>
      </section>
    </main>
  );
}
