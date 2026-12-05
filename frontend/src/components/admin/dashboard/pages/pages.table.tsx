"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Tabs,
  Table,
  Tag,
  notification,
} from "antd";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";
import PageRoutesTable from "./page-routes.table";

interface ManagedPage {
  _id: string;
  title: string;
  slug: string;
  content: string;
  is_system_route?: boolean;
  access_roles?: string[];
  access_user_ids?: string[];
  is_access_restricted: boolean;
  banner_url?: string;
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/pages`;

export default function PagesTable() {
  const { data: session } = useSession();
  const [form] = Form.useForm<ManagedPage>();
  const [pages, setPages] = useState<ManagedPage[]>([]);
  const [editing, setEditing] = useState<ManagedPage | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const accessToken = session?.access_token;

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const response = await sendRequest<{ data: ManagedPage[] }>({
        url: api,
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setPages(response.data);
    } catch (error) {
      notification.error({
        message: "Không thể tải trang",
        description:
          error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const openForm = (page?: ManagedPage) => {
    setEditing(page ?? null);
    form.setFieldsValue(
      page ?? {
        title: "",
        slug: "",
        content: "",
        access_roles: [],
        access_user_ids: [],
        is_access_restricted: false,
        banner_url: "",
      },
    );
    setOpen(true);
  };

  const save = async (values: ManagedPage) => {
    if (!accessToken) return;
    setLoading(true);
    try {
      await sendRequest({
        url: editing ? `${api}/${editing._id}` : api,
        method: editing ? "PATCH" : "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: { ...values, slug: values.slug.trim().toLowerCase() },
      });
      setOpen(false);
      notification.success({ message: "Đã lưu cài đặt trang" });
      await load();
    } catch (error) {
      notification.error({
        message: "Không thể lưu trang",
        description:
          error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  };

  const remove = async (page: ManagedPage) => {
    if (!accessToken) return;
    try {
      await sendRequest({
        url: `${api}/${page._id}`,
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      await load();
    } catch (error) {
      notification.error({
        message: "Không thể xóa trang",
        description:
          error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    }
  };

  const columns = [
    { title: "Tên trang", dataIndex: "title" },
    {
      title: "Đường dẫn",
      dataIndex: "slug",
      render: (slug: string) => `/${slug}`,
    },
    {
      title: "Quyền truy cập",
      render: (_: unknown, page: ManagedPage) =>
        page.is_access_restricted ? (
          <Space wrap>
            {(page.access_roles ?? []).map((role) => (
              <Tag key={role}>
                {role === "ADMIN"
                  ? "Quản trị viên"
                  : role === "STAFF"
                    ? "Nhân viên"
                    : "Khách hàng"}
              </Tag>
            ))}
            {(page.access_user_ids ?? []).length > 0 && (
              <Tag>{page.access_user_ids?.length} người dùng</Tag>
            )}
          </Space>
        ) : (
          <Tag color="green">Công khai</Tag>
        ),
    },
    {
      title: "Ảnh bìa",
      render: (_: unknown, page: ManagedPage) =>
        page.banner_url ? (
          <a href={page.banner_url} target="_blank" rel="noreferrer">
            Xem ảnh
          </a>
        ) : (
          "—"
        ),
    },
    {
      title: "Thao tác",
      render: (_: unknown, page: ManagedPage) => (
        <Space>
          <Button type="link" onClick={() => openForm(page)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa trang này?"
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => remove(page)}
          >
            <Button danger type="link">
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Tabs
      defaultActiveKey="routes"
      items={[
        {
          key: "routes",
          label: "Route ứng dụng",
          children: <PageRoutesTable />,
        },
        {
          key: "content",
          label: "Trang nội dung",
          children: (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 16,
                }}
              >
                <div>
                  <h2>Quản lý trang nội dung</h2>
                  <p>Quản lý nội dung riêng biệt với route của ứng dụng.</p>
                </div>
                <Button type="primary" onClick={() => openForm()}>
                  Thêm trang
                </Button>
              </div>
              <Table
                rowKey="_id"
                columns={columns}
                dataSource={pages}
                loading={loading}
              />
              <Modal
                title={editing ? "Cập nhật trang" : "Thêm trang"}
                open={open}
                onCancel={() => setOpen(false)}
                onOk={() => form.submit()}
                confirmLoading={loading}
                width={720}
                destroyOnClose
              >
                <Form form={form} layout="vertical" onFinish={save}>
                  <Form.Item
                    name="title"
                    label="Tên trang"
                    rules={[{ required: true }]}
                  >
                    <Input maxLength={255} />
                  </Form.Item>
                  <Form.Item
                    name="slug"
                    label="Đường dẫn (không gồm dấu / ở đầu)"
                    rules={[{ required: true }]}
                  >
                    <Input
                      maxLength={255}
                      disabled={Boolean(editing?.is_system_route)}
                    />
                  </Form.Item>
                  <Form.Item
                    name="content"
                    label="Nội dung trang"
                    rules={[{ required: true }]}
                  >
                    <Input.TextArea rows={5} />
                  </Form.Item>
                  <Form.Item
                    name="is_access_restricted"
                    label="Giới hạn quyền truy cập"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item name="access_roles" label="Vai trò được phép">
                    <Select
                      mode="multiple"
                      options={[
                        { value: "USER", label: "Khách hàng" },
                        { value: "STAFF", label: "Nhân viên" },
                        { value: "ADMIN", label: "Quản trị viên" },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item
                    name="access_user_ids"
                    label="Mã tài khoản được phép"
                  >
                    <Select mode="tags" tokenSeparators={[",", " "]} />
                  </Form.Item>
                  <Form.Item name="banner_url" label="Đường dẫn ảnh trang">
                    <Input
                      maxLength={2048}
                      placeholder="Tải lên trong mục Hình ảnh và phương tiện hoặc dán đường dẫn"
                    />
                  </Form.Item>
                </Form>
              </Modal>
            </>
          ),
        },
      ]}
    />
  );
}
