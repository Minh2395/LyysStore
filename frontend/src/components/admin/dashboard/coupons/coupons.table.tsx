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
        message: "Could not load vouchers",
        description: error instanceof Error ? error.message : "Request failed",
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
      form.setFields([{ name: "end_date", errors: ["End date must be after start date"] }]);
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
      notification.success({ message: editing ? "Voucher updated" : "Voucher created" });
      setOpen(false);
      await load();
    } catch (error) {
      notification.error({
        message: "Could not save voucher",
        description: error instanceof Error ? error.message : "Request failed",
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
      notification.success({ message: "Voucher deleted" });
      await load();
    } catch (error) {
      notification.error({
        message: "Could not delete voucher",
        description: error instanceof Error ? error.message : "Request failed",
      });
    }
  };

  const columns = [
    { title: "Code", dataIndex: "code" },
    {
      title: "Discount",
      render: (_: unknown, coupon: Coupon) =>
        coupon.type === "PERCENTAGE" ? `${coupon.value}%` : `${coupon.value.toLocaleString("vi-VN")} ₫`,
    },
    { title: "Usage", render: (_: unknown, coupon: Coupon) => `${coupon.used_count}/${coupon.usage_limit || "∞"}` },
    {
      title: "Validity",
      render: (_: unknown, coupon: Coupon) =>
        `${new Date(coupon.start_date).toLocaleDateString()} – ${new Date(coupon.end_date).toLocaleDateString()}`,
    },
    {
      title: "Status",
      render: (_: unknown, coupon: Coupon) =>
        <Tag color={coupon.is_active ? "green" : "default"}>{coupon.is_active ? "Active" : "Inactive"}</Tag>,
    },
    {
      title: "Actions",
      render: (_: unknown, coupon: Coupon) => (
        <Space>
          <Button type="link" onClick={() => edit(coupon)}>Edit</Button>
          <Popconfirm title="Delete this voucher?" onConfirm={() => remove(coupon)}>
            <Button danger type="link">Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2>Coupons & vouchers</h2>
        <Button type="primary" onClick={() => edit()}>Create voucher</Button>
      </div>
      <Table rowKey="_id" columns={columns} dataSource={items} loading={loading} />
      <Modal
        title={editing ? "Edit voucher" : "Create voucher"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item name="code" label="Code" rules={[{ required: true, whitespace: true }]}>
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="type" label="Discount type" rules={[{ required: true }]}>
            <Select options={[
              { value: "PERCENTAGE", label: "Percentage" },
              { value: "FIXED_AMOUNT", label: "Fixed amount" },
            ]} />
          </Form.Item>
          <Form.Item
            name="value"
            label="Discount value"
            rules={[
              { required: true },
              { type: "number", min: 0, message: "Value cannot be negative" },
              {
                validator: (_, value: number) =>
                  form.getFieldValue("type") !== "PERCENTAGE" || value <= 100
                    ? Promise.resolve()
                    : Promise.reject(new Error("Percentage cannot exceed 100")),
              },
            ]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="min_order_value" label="Minimum order value">
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="max_discount" label="Maximum discount (0 = unlimited)">
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="usage_limit" label="Total usage limit (0 = unlimited)">
            <InputNumber min={0} precision={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="per_user_limit" label="Per-customer usage limit (0 = unlimited)">
            <InputNumber min={0} precision={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="start_date" label="Valid from" rules={[{ required: true }]}>
            <Input type="datetime-local" />
          </Form.Item>
          <Form.Item name="end_date" label="Valid until" rules={[{ required: true }]}>
            <Input type="datetime-local" />
          </Form.Item>
          <Form.Item name="is_active" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
