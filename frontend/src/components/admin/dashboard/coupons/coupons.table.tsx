"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  notification,
} from "antd";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

interface Coupon {
  _id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED_AMOUNT";
  value: number;
  min_order_value: number;
  max_discount: number;
  usage_limit: number;
  per_user_limit: number;
  used_count: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

interface CouponForm {
  code: string;
  type: Coupon["type"];
  value: number;
  min_order_value?: number;
  max_discount?: number;
  usage_limit?: number;
  per_user_limit?: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/coupons`;
const asLocalInput = (value: string) => {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

export default function CouponsTable() {
  const { data: session } = useSession();
  const [form] = Form.useForm<CouponForm>();
  const [items, setItems] = useState<Coupon[]>([]);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    try {
      const response = await sendRequest<{ data: Coupon[] }>({
        url: api,
        method: "GET",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      setItems(response.data);
    } catch (error) {
      notification.error({
        message: "Không thể tải mã giảm giá",
        description: error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    void load();
  }, [load]);

  const edit = (coupon?: Coupon) => {
    setEditing(coupon ?? null);
    form.setFieldsValue(
      coupon
        ? {
            ...coupon,
            start_date: asLocalInput(coupon.start_date),
            end_date: asLocalInput(coupon.end_date),
          }
        : {
            type: "PERCENTAGE",
            value: 0,
            min_order_value: 0,
            max_discount: 0,
            usage_limit: 0,
            per_user_limit: 0,
            is_active: true,
          },
    );
    setOpen(true);
  };

  const save = async (values: CouponForm) => {
    if (!session?.access_token) return;
    if (new Date(values.end_date) <= new Date(values.start_date)) {
      form.setFields([{ name: "end_date", errors: ["Ngày kết thúc phải sau ngày bắt đầu"] }]);
      return;
    }
    setLoading(true);
    try {
      const body = {
        ...values,
        code: values.code.trim().toUpperCase(),
        start_date: new Date(values.start_date).toISOString(),
        end_date: new Date(values.end_date).toISOString(),
      };
      await sendRequest({
        url: editing ? `${api}/${editing._id}` : api,
        method: editing ? "PATCH" : "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body,
      });
      notification.success({ message: editing ? "Đã cập nhật mã giảm giá" : "Đã tạo mã giảm giá" });
      setOpen(false);
      await load();
    } catch (error) {
      notification.error({
        message: "Không thể lưu mã giảm giá",
        description: error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  };

  const remove = async (coupon: Coupon) => {
    if (!session?.access_token) return;
    try {
      await sendRequest({
        url: `${api}/${coupon._id}`,
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      notification.success({ message: "Đã xóa mã giảm giá" });
      await load();
    } catch (error) {
      notification.error({
        message: "Không thể xóa mã giảm giá",
        description: error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    }
  };

  const columns = [
    { title: "Mã giảm giá", dataIndex: "code" },
    {
      title: "Mức giảm",
      render: (_: unknown, coupon: Coupon) =>
        coupon.type === "PERCENTAGE" ? `${coupon.value}%` : `${coupon.value.toLocaleString("vi-VN")} ₫`,
    },
    { title: "Lượt sử dụng", render: (_: unknown, coupon: Coupon) => `${coupon.used_count}/${coupon.usage_limit || "∞"}` },
    {
      title: "Thời hạn",
      render: (_: unknown, coupon: Coupon) =>
        `${new Date(coupon.start_date).toLocaleDateString()} – ${new Date(coupon.end_date).toLocaleDateString()}`,
    },
    {
      title: "Trạng thái",
      render: (_: unknown, coupon: Coupon) =>
        <Tag color={coupon.is_active ? "green" : "default"}>{coupon.is_active ? "Đang hoạt động" : "Ngừng hoạt động"}</Tag>,
    },
    {
      title: "Thao tác",
      render: (_: unknown, coupon: Coupon) => (
        <Space>
          <Button type="link" onClick={() => edit(coupon)}>Sửa</Button>
          <Popconfirm title="Xóa mã giảm giá này?" okText="Xóa" cancelText="Hủy" onConfirm={() => remove(coupon)}>
            <Button danger type="link">Xóa</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2>Mã giảm giá và phiếu ưu đãi</h2>
        <Button type="primary" onClick={() => edit()}>Tạo mã giảm giá</Button>
      </div>
      <Table rowKey="_id" columns={columns} dataSource={items} loading={loading} />
      <Modal
        title={editing ? "Cập nhật mã giảm giá" : "Tạo mã giảm giá"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item name="code" label="Mã giảm giá" rules={[{ required: true, whitespace: true }]}>
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="type" label="Loại giảm giá" rules={[{ required: true }]}>
            <Select options={[
              { value: "PERCENTAGE", label: "Theo phần trăm" },
              { value: "FIXED_AMOUNT", label: "Số tiền cố định" },
            ]} />
          </Form.Item>
          <Form.Item
            name="value"
            label="Giá trị giảm"
            rules={[
              { required: true },
              { type: "number", min: 0, message: "Giá trị không được âm" },
              {
                validator: (_, value: number) =>
                  form.getFieldValue("type") !== "PERCENTAGE" || value <= 100
                    ? Promise.resolve()
                    : Promise.reject(new Error("Mức giảm phần trăm không được vượt quá 100%")),
              },
            ]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="min_order_value" label="Giá trị đơn hàng tối thiểu">
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="max_discount" label="Mức giảm tối đa (0 = không giới hạn)">
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="usage_limit" label="Tổng lượt sử dụng (0 = không giới hạn)">
            <InputNumber min={0} precision={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="per_user_limit" label="Lượt sử dụng mỗi khách hàng (0 = không giới hạn)">
            <InputNumber min={0} precision={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="start_date" label="Có hiệu lực từ" rules={[{ required: true }]}>
            <Input type="datetime-local" />
          </Form.Item>
          <Form.Item name="end_date" label="Có hiệu lực đến" rules={[{ required: true }]}>
            <Input type="datetime-local" />
          </Form.Item>
          <Form.Item name="is_active" label="Đang hoạt động" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
