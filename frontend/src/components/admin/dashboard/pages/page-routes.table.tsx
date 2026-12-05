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
  Table,
  Tag,
  notification,
} from "antd";
import type { TableColumnsType } from "antd";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

interface ManagedRoute {
  _id: string;
  title: string;
  route_path: string;
  is_system_route: boolean;
  is_protected: boolean;
  is_access_restricted: boolean;
  access_roles?: string[];
  access_user_ids?: string[];
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/pages/routes`;

export default function PageRoutesTable() {
  const { data: session } = useSession();
  const [form] = Form.useForm<ManagedRoute>();
  const [routes, setRoutes] = useState<ManagedRoute[]>([]);
  const [editing, setEditing] = useState<ManagedRoute | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const accessToken = session?.access_token;

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const response = await sendRequest<{ data: ManagedRoute[] }>({
        url: api,
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setRoutes(response.data);
    } catch (error) {
      notification.error({
        message: "Không thể tải danh sách route",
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

  const openForm = (route?: ManagedRoute) => {
    setEditing(route ?? null);
    form.setFieldsValue(
      route ?? {
        title: "",
        route_path: "",
        is_system_route: false,
        is_protected: false,
        is_access_restricted: false,
        access_roles: [],
        access_user_ids: [],
      },
    );
    setOpen(true);
  };

  const save = async (values: ManagedRoute) => {
    if (!accessToken) return;
    setLoading(true);
    try {
      await sendRequest({
        url: editing ? `${api}/${editing._id}` : api,
        method: editing ? "PATCH" : "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: { ...values, route_path: values.route_path.trim().toLowerCase() },
      });
      setOpen(false);
      notification.success({ message: "Đã lưu route" });
      await load();
    } catch (error) {
      notification.error({
        message: "Không thể lưu route",
        description:
          error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  };

  const remove = async (route: ManagedRoute) => {
    if (!accessToken) return;
    try {
      await sendRequest({
        url: `${api}/${route._id}`,
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      notification.success({ message: "Đã xóa route" });
      await load();
    } catch (error) {
      notification.error({
        message: "Không thể xóa route",
        description:
          error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    }
  };

  const columns: TableColumnsType<ManagedRoute> = [
    { title: "Tên route", dataIndex: "title" },
    {
      title: "Đường dẫn",
      dataIndex: "route_path",
      render: (path: string) => <code>{path}</code>,
    },
    {
      title: "Bảo vệ",
      render: (_, route) => (
        <Space wrap>
          {route.is_system_route && <Tag color="blue">Hệ thống</Tag>}
          {route.is_protected && (
            <Tag color="red">Không thể di chuyển / xóa</Tag>
          )}
          {!route.is_system_route && !route.is_protected && (
            <Tag>Route tùy chỉnh</Tag>
          )}
        </Space>
      ),
    },
    {
      title: "Quyền truy cập",
      render: (_, route) =>
        route.is_access_restricted ? (
          <Space wrap>
            {(route.access_roles ?? []).map((role) => (
              <Tag key={role}>{role}</Tag>
            ))}
            {(route.access_user_ids ?? []).length > 0 && (
              <Tag>{route.access_user_ids?.length} người dùng</Tag>
            )}
          </Space>
        ) : (
          <Tag color="green">Công khai</Tag>
        ),
    },
    {
      title: "Thao tác",
      render: (_, route) => (
        <Space>
          <Button type="link" onClick={() => openForm(route)}>
            Sửa
          </Button>
          {!route.is_protected && !route.is_system_route && (
            <Popconfirm
              title="Xóa route này?"
              okText="Xóa"
              cancelText="Hủy"
              onConfirm={() => remove(route)}
            >
              <Button danger type="link">
                Xóa
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <div>
          <h2>Quản lý route ứng dụng</h2>
          <p>
            Danh sách được đọc trực tiếp từ MySQL; thay đổi cũng có thể thực
            hiện trong MySQL Workbench.
          </p>
        </div>
        <Button type="primary" onClick={() => openForm()}>
          Thêm route
        </Button>
      </div>
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={routes}
        loading={loading}
      />
      <Modal
        title={editing ? "Cập nhật route" : "Thêm route"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item
            name="title"
            label="Tên route"
            rules={[{ required: true }]}
          >
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item
            name="route_path"
            label="Đường dẫn route"
            rules={[{ required: true }]}
          >
            <Input
              maxLength={512}
              placeholder="/products/[id]"
              disabled={Boolean(
                editing?.is_protected || editing?.is_system_route,
              )}
            />
          </Form.Item>
          <Form.Item
            name="is_system_route"
            label="Route hệ thống"
            valuePropName="checked"
          >
            <Switch disabled={Boolean(editing?.is_protected)} />
          </Form.Item>
          <Form.Item
            name="is_protected"
            label="Bảo vệ route"
            valuePropName="checked"
          >
            <Switch />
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
          <Form.Item name="access_user_ids" label="Mã tài khoản được phép">
            <Select mode="tags" tokenSeparators={[",", " "]} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
