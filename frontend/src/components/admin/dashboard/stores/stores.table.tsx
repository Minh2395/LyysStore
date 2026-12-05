"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import type { TableColumnsType } from "antd";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

type StoreLocationType = "STORE" | "BRANCH" | "WAREHOUSE";
type OperatingHours = Record<string, string>;

interface StoreRecord {
  _id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  contact_name: string | null;
  website: string | null;
  location_type: StoreLocationType;
  parent_store_id: string | null;
  operating_hours: OperatingHours | null;
  description: string | null;
  is_active: boolean;
}

interface StoreFormValues {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  contact_name?: string;
  website?: string;
  location_type: StoreLocationType;
  parent_store_id?: string;
  operating_hours_json: string;
  description?: string;
  is_active: boolean;
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/stores`;
const locationOptions = [
  { value: "STORE", label: "Cửa hàng" },
  { value: "BRANCH", label: "Chi nhánh" },
  { value: "WAREHOUSE", label: "Kho" },
];

function isOperatingHours(value: unknown): value is OperatingHours {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((hours) => typeof hours === "string")
  );
}

export default function StoresTable() {
  const { data: session } = useSession();
  const [form] = Form.useForm<StoreFormValues>();
  const [stores, setStores] = useState<StoreRecord[]>([]);
  const [editing, setEditing] = useState<StoreRecord | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState("");
  const token = session?.access_token;

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await sendRequest<{ data: StoreRecord[] }>({
        url: `${api}/manage`,
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      setStores(response.data);
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Không thể tải cửa hàng.",
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const parentOptions = useMemo(
    () =>
      stores
        .filter((store) => store._id !== editing?._id)
        .map((store) => ({ value: store._id, label: store.name })),
    [editing?._id, stores],
  );

  const openForm = (store?: StoreRecord) => {
    setEditing(store ?? null);
    form.setFieldsValue({
      name: store?.name ?? "",
      address: store?.address ?? "",
      phone: store?.phone ?? "",
      email: store?.email ?? "",
      contact_name: store?.contact_name ?? "",
      website: store?.website ?? "",
      location_type: store?.location_type ?? "STORE",
      parent_store_id: store?.parent_store_id ?? undefined,
      operating_hours_json: JSON.stringify(
        store?.operating_hours ?? {},
        null,
        2,
      ),
      description: store?.description ?? "",
      is_active: store?.is_active ?? true,
    });
    setOpen(true);
  };

  const save = async (values: StoreFormValues) => {
    if (!token) return;
    let operatingHours: unknown;
    try {
      operatingHours = JSON.parse(values.operating_hours_json || "{}");
    } catch {
      message.error("Giờ hoạt động phải là JSON hợp lệ.");
      return;
    }
    if (!isOperatingHours(operatingHours)) {
      message.error("Giờ hoạt động phải là một đối tượng JSON gồm các chuỗi.");
      return;
    }

    setLoading(true);
    try {
      await sendRequest({
        url: editing ? `${api}/${editing._id}` : api,
        method: editing ? "PATCH" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: {
          ...values,
          name: values.name.trim(),
          address: values.address?.trim() || null,
          phone: values.phone?.trim() || null,
          email: values.email?.trim() || null,
          contact_name: values.contact_name?.trim() || null,
          website: values.website?.trim() || null,
          parent_store_id: values.parent_store_id || null,
          operating_hours: operatingHours,
          operating_hours_json: undefined,
          description: values.description?.trim() || null,
        },
      });
      setOpen(false);
      message.success("Đã lưu thông tin cửa hàng.");
      await load();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Không thể lưu cửa hàng.",
      );
    } finally {
      setLoading(false);
    }
  };

  const setActive = async (store: StoreRecord, isActive: boolean) => {
    if (!token) return;
    setSavingId(store._id);
    try {
      await sendRequest({
        url: `${api}/${store._id}`,
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: { is_active: isActive },
      });
      setStores((current) =>
        current.map((item) =>
          item._id === store._id ? { ...item, is_active: isActive } : item,
        ),
      );
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật trạng thái cửa hàng.",
      );
    } finally {
      setSavingId("");
    }
  };

  const columns: TableColumnsType<StoreRecord> = [
    { title: "Tên địa điểm", dataIndex: "name", key: "name" },
    {
      title: "Loại",
      dataIndex: "location_type",
      key: "location_type",
      render: (type: StoreLocationType) =>
        locationOptions.find((option) => option.value === type)?.label ?? type,
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
      key: "address",
      render: (value: string | null) => value || "—",
    },
    {
      title: "Liên hệ",
      key: "contact",
      render: (_, store) => (
        <div>
          <div>{store.contact_name || store.phone || "—"}</div>
          <Typography.Text type="secondary">
            {store.email || ""}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: "Giờ hoạt động",
      dataIndex: "operating_hours",
      key: "operating_hours",
      render: (hours: OperatingHours | null) =>
        hours && Object.keys(hours).length
          ? Object.entries(hours)
              .map(([day, value]) => `${day}: ${value}`)
              .join(" · ")
          : "Chưa thiết lập",
    },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      key: "is_active",
      render: (active: boolean, store) => (
        <Space>
          <Tag color={active ? "green" : "default"}>
            {active ? "Đang hoạt động" : "Ngừng hoạt động"}
          </Tag>
          <Switch
            checked={active}
            loading={savingId === store._id}
            aria-label={`Trạng thái ${store.name}`}
            onChange={(checked) => void setActive(store, checked)}
          />
        </Space>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      render: (_, store) => (
        <Button type="link" onClick={() => openForm(store)}>
          Sửa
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
          alignItems: "center",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <div>
          <h1>Quản lý cửa hàng và kho</h1>
          <p>Quản lý thông tin, chi nhánh, kho, giờ hoạt động và liên hệ.</p>
        </div>
        <Space>
          <Button onClick={() => void load()} loading={loading}>
            Làm mới
          </Button>
          <Button type="primary" onClick={() => openForm()}>
            Thêm địa điểm
          </Button>
        </Space>
      </header>
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={stores}
        loading={loading}
        scroll={{ x: 1100 }}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        locale={{ emptyText: "Chưa có cửa hàng hoặc kho." }}
      />
      <Modal
        title={editing ? "Cập nhật địa điểm" : "Thêm địa điểm"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
        destroyOnClose
        width={720}
      >
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item
            name="name"
            label="Tên địa điểm"
            rules={[{ required: true, whitespace: true, max: 255 }]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Space style={{ display: "flex" }} align="start">
            <Form.Item
              name="location_type"
              label="Loại địa điểm"
              rules={[{ required: true }]}
              style={{ flex: 1 }}
            >
              <Select options={locationOptions} />
            </Form.Item>
            <Form.Item
              name="parent_store_id"
              label="Địa điểm cha (nếu có)"
              style={{ flex: 1 }}
            >
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                options={parentOptions}
              />
            </Form.Item>
          </Space>
          <Form.Item name="address" label="Địa chỉ">
            <Input maxLength={255} />
          </Form.Item>
          <Space style={{ display: "flex" }} align="start">
            <Form.Item
              name="contact_name"
              label="Người liên hệ"
              style={{ flex: 1 }}
            >
              <Input maxLength={255} />
            </Form.Item>
            <Form.Item name="phone" label="Điện thoại" style={{ flex: 1 }}>
              <Input maxLength={64} />
            </Form.Item>
            <Form.Item name="email" label="Email" style={{ flex: 1 }}>
              <Input maxLength={320} />
            </Form.Item>
          </Space>
          <Form.Item name="website" label="Website">
            <Input maxLength={512} />
          </Form.Item>
          <Form.Item
            name="operating_hours_json"
            label="Giờ hoạt động (JSON)"
            help='Ví dụ: {"monday":"09:00-18:00","sunday":"Đóng cửa"}'
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="description" label="Ghi chú">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item
            name="is_active"
            label="Đang hoạt động"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
