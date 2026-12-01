"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  notification,
  Radio,
  Row,
  Select,
  Spin,
  Typography,
} from "antd";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "./users.content.cart";
import { sendRequest } from "@/utils/api";
import "../../../static/css/users/users.content.orders.css";

const { Title, Text } = Typography;
const { TextArea } = Input;
const backend = process.env.NEXT_PUBLIC_BACKEND_URL;
const shippingFee = 30000;

interface Ward {
  code: number;
  name: string;
}

interface District {
  code: number;
  name: string;
  wards: Ward[];
}

interface Province {
  code: number;
  name: string;
  districts: District[];
}

interface VoucherQuote {
  coupon: { code: string };
  discount: number;
}

interface CheckoutResponse {
  data: {
    order: { _id: string };
    invoice: { _id: string; invoice_number: string };
  };
}

export default function UsersContentOrders() {
  const [form] = Form.useForm();
  const { data: session, status } = useSession();
  const {
    items,
    selectedIds,
    selectedSubtotal,
    setCart,
  } = useCart();
  const router = useRouter();
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<number>();
  const [selectedDistrict, setSelectedDistrict] = useState<number>();
  const [couponCode, setCouponCode] = useState("");
  const [quote, setQuote] = useState<VoucherQuote | null>(null);
  const [loadingLocations, setLoadingLocations] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const subtotal = Math.max(0, Number(selectedSubtotal) || 0);
  const discount = Math.min(subtotal, Math.max(0, Number(quote?.discount) || 0));
  const total = Math.max(0, subtotal - discount + shippingFee);

  const districts = useMemo(
    () => provinces.find((province) => province.code === selectedProvince)?.districts ?? [],
    [provinces, selectedProvince],
  );
  const wards = useMemo(
    () => districts.find((district) => district.code === selectedDistrict)?.wards ?? [],
    [districts, selectedDistrict],
  );

  useEffect(() => {
    let active = true;
    fetch("https://provinces.open-api.vn/api/?depth=3")
      .then(async (response) => {
        if (!response.ok) throw new Error("Location service is unavailable");
        return (await response.json()) as Province[];
      })
      .then((data) => {
        if (active) setProvinces(data);
      })
      .catch((error: Error) =>
        notification.error({
          message: "Could not load address locations",
          description: error.message,
        }),
      )
      .finally(() => {
        if (active) setLoadingLocations(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const applyCoupon = async () => {
    if (!session?.access_token) {
      router.push("/auth/login");
      return;
    }
    if (!couponCode.trim()) {
      notification.warning({ message: "Nhập mã giảm giá" });
      return;
    }
    setApplyingCoupon(true);
    try {
      const response = await sendRequest<{ data: VoucherQuote }>({
        url: `${backend}/api/v1/coupons/validate`,
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { code: couponCode.trim(), subtotal },
      });
      setQuote(response.data);
      setCouponCode(response.data.coupon.code);
      notification.success({ message: "Đã áp dụng mã giảm giá" });
    } catch (error) {
      setQuote(null);
      notification.error({
        message: "Mã giảm giá không hợp lệ",
        description: error instanceof Error ? error.message : "Request failed",
      });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const submitOrder = async (values: Record<string, string>) => {
    if (!session?.access_token) {
      router.push("/auth/login");
      return;
    }
    if (items.length === 0 || selectedIds.length === 0) {
      notification.error({
        message:
          items.length === 0
            ? "Giỏ hàng đang trống"
            : "Vui lòng chọn sản phẩm cần thanh toán trong giỏ hàng.",
      });
      return;
    }
    setSubmitting(true);
    try {
      const response = await sendRequest<CheckoutResponse>({
        url: `${backend}/api/v1/orders`,
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: {
          receiver_name: values.full_name,
          phone: values.phone,
          province: values.province,
          district: values.district,
          ward: values.ward,
          street: values.address,
          address_line: values.address,
          payment_method:
            values.payment === "momo"
              ? "MOMO"
              : values.payment === "bank"
                ? "BANK_TRANSFER"
                : "COD",
          coupon_code: quote?.coupon.code,
          selected_product_ids: selectedIds,
        },
      });
      if (!response.data?.invoice?._id) {
        throw new Error("Đơn hàng đã tạo nhưng không nhận được mã hóa đơn.");
      }
      setCart(
        items.filter(
          (item) => !selectedIds.includes(item.product_id?._id ?? ""),
        ),
      );
      notification.success({ message: "Đặt hàng thành công" });
      router.push(`/invoice/${response.data.invoice._id}`);
    } catch (error) {
      notification.error({
        message: "Không thể tạo đơn hàng",
        description: error instanceof Error ? error.message : "Request failed",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "loading" || loadingLocations) {
    return <Spin style={{ display: "block", margin: "64px auto" }} />;
  }

  return (
    <div id="orders-page" className="orders-page">
      <div className="orders-container">
        <Row className="orders-layout">
          <Col className="orders-main">
            <div id="orders-left" className="orders-left">
              <Form
                id="orders-form"
                className="orders-form"
                form={form}
                layout="vertical"
                size="large"
                onFinish={submitOrder}
              >
                <section id="shipping-section" className="shipping-section">
                  <Title level={2} className="section-title">THÔNG TIN GIAO HÀNG</Title>
                  {items.length === 0 ? (
                    <Alert type="warning" message="Giỏ hàng đang trống" showIcon />
                  ) : selectedIds.length === 0 ? (
                    <Alert
                      type="warning"
                      message="Vui lòng quay lại giỏ hàng và chọn ít nhất một sản phẩm để thanh toán."
                      showIcon
                    />
                  ) : null}
                  <Row className="form-row">
                    <Col className="form-col">
                      <Form.Item name="full_name" rules={[{ required: true, message: "Nhập họ tên" }]}>
                        <Input placeholder="Họ và tên" maxLength={255} />
                      </Form.Item>
                    </Col>
                    <Col className="form-col">
                      <Form.Item name="phone" rules={[{ required: true, message: "Nhập số điện thoại" }]}>
                        <Input placeholder="Số điện thoại" maxLength={64} />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item name="address" rules={[{ required: true, message: "Nhập địa chỉ" }]}>
                    <Input placeholder="Số nhà, tên đường" maxLength={255} />
                  </Form.Item>
                  <Form.Item name="province" rules={[{ required: true, message: "Chọn tỉnh / thành phố" }]}>
                    <Select
                      showSearch
                      optionFilterProp="label"
                      placeholder="Tỉnh / Thành phố"
                      options={provinces.map((province) => ({ value: province.name, label: province.name, code: province.code }))}
                      onChange={(_, option) => {
                        const selected = Array.isArray(option) ? option[0] : option;
                        setSelectedProvince(selected?.code as number);
                        setSelectedDistrict(undefined);
                        form.setFieldsValue({ district: undefined, ward: undefined });
                      }}
                    />
                  </Form.Item>
                  <Row className="form-row">
                    <Col className="form-col">
                      <Form.Item name="district" rules={[{ required: true, message: "Chọn quận / huyện" }]}>
                        <Select
                          showSearch
                          optionFilterProp="label"
                          placeholder="Quận / Huyện"
                          disabled={!districts.length}
                          options={districts.map((district) => ({ value: district.name, label: district.name, code: district.code }))}
                          onChange={(_, option) => {
                            const selected = Array.isArray(option) ? option[0] : option;
                            setSelectedDistrict(selected?.code as number);
                            form.setFieldValue("ward", undefined);
                          }}
                        />
                      </Form.Item>
                    </Col>
                    <Col className="form-col">
                      <Form.Item name="ward" rules={[{ required: true, message: "Chọn phường / xã" }]}>
                        <Select
                          showSearch
                          optionFilterProp="label"
                          virtual
                          placeholder="Phường / Xã"
                          disabled={!wards.length}
                          options={wards.map((ward) => ({ value: ward.name, label: ward.name }))}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item name="note">
                    <TextArea rows={4} placeholder="Ghi chú" maxLength={1000} />
                  </Form.Item>
                </section>

                <section id="payment-section" className="payment-section">
                  <Title level={2} className="section-title">HÌNH THỨC THANH TOÁN</Title>
                  <Text type="secondary">Toàn bộ giao dịch được bảo mật và mã hóa</Text>
                  <Form.Item name="payment" initialValue="cod">
                    <Radio.Group className="payment-group">
                      <Card><Radio value="bank">Chuyển khoản ngân hàng</Radio></Card>
                      <Card><Radio value="momo">Ví MoMo</Radio></Card>
                      <Card><Radio value="cod">Thanh toán khi nhận hàng (COD)</Radio></Card>
                    </Radio.Group>
                  </Form.Item>
                  <Button
                    type="primary"
                    size="large"
                    block
                    htmlType="submit"
                    loading={submitting}
                    disabled={!items.length || selectedIds.length === 0}
                  >
                    THANH TOÁN NGAY
                  </Button>
                </section>
              </Form>
            </div>
          </Col>
          <Col className="orders-sidebar">
            <aside id="orders-summary">
              <Card bordered={false}>
                <Title level={2}>GIỎ HÀNG ({items.reduce((sum, item) => sum + item.quantity, 0)})</Title>
                <div className="coupon-box">
                  <Row className="coupon-row">
                    <Col className="coupon-input">
                      <Input
                        placeholder="Mã giảm giá"
                        value={couponCode}
                        onChange={(event) => {
                          setCouponCode(event.target.value);
                          setQuote(null);
                        }}
                        onPressEnter={applyCoupon}
                      />
                    </Col>
                    <Col><Button type="primary" loading={applyingCoupon} onClick={applyCoupon}>CHỌN MÃ</Button></Col>
                  </Row>
                </div>
                <Divider />
                <div className="summary-content">
                  <div className="summary-row"><Text>Tạm tính</Text><Text>{subtotal.toLocaleString("vi-VN")}đ</Text></div>
                  <div className="summary-row"><Text>Giảm giá</Text><Text>-{discount.toLocaleString("vi-VN")}đ</Text></div>
                  <div className="summary-row"><Text>Phí giao hàng</Text><Text>{shippingFee.toLocaleString("vi-VN")}đ</Text></div>
                </div>
                <Divider />
                <div className="summary-total">
                  <Title level={2}>TỔNG</Title>
                  <Title level={2}>{total.toLocaleString("vi-VN")}đ</Title>
                </div>
              </Card>
            </aside>
          </Col>
        </Row>
      </div>
    </div>
  );
}
