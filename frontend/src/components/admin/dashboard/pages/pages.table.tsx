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
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

interface ManagedPage {
  _id: string;
  title: string;
  slug: string;
  content: string;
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

  const load = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    try {
      const response = await sendRequest<{ data: ManagedPage[] }>({
        url: api,
        method: "GET",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      setPages(response.data);
    } catch (error) {
      notification.error({
        message: "Could not load pages",
        description: error instanceof Error ? error.message : "Request failed",
      });
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    void load();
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
    if (!session?.access_token) return;
    setLoading(true);
    try {
      await sendRequest({
        url: editing ? `${api}/${editing._id}` : api,
        method: editing ? "PATCH" : "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { ...values, slug: values.slug.trim().toLowerCase() },
      });
      setOpen(false);
      notification.success({ message: "Page settings saved" });
      await load();
    } catch (error) {
      notification.error({
        message: "Could not save page",
        description: error instanceof Error ? error.message : "Request failed",
      });
    } finally {
      setLoading(false);
    }
  };

  const remove = async (page: ManagedPage) => {
    if (!session?.access_token) return;
    try {
      await sendRequest({
        url: `${api}/${page._id}`,
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      await load();
    } catch (error) {
      notification.error({
        message: "Could not delete page",
        description: error instanceof Error ? error.message : "Request failed",
      });
    }
  };

  const columns = [
    { title: "Page", dataIndex: "title" },
    { title: "Route key", dataIndex: "slug", render: (slug: string) => `/${slug}` },
    {
      title: "Access",
      render: (_: unknown, page: ManagedPage) =>
        page.is_access_restricted
          ? <Space wrap>{(page.access_roles ?? []).map((role) => <Tag key={role}>{role}</Tag>)}{(page.access_user_ids ?? []).length > 0 && <Tag>{page.access_user_ids?.length} user(s)</Tag>}</Space>
          : <Tag color="green">Public</Tag>,
    },
    {
      title: "Banner",
      render: (_: unknown, page: ManagedPage) =>
        page.banner_url ? <a href={page.banner_url} target="_blank" rel="noreferrer">View image</a> : "—",
    },
    {
      title: "Actions",
      render: (_: unknown, page: ManagedPage) => (
        <Space>
          <Button type="link" onClick={() => openForm(page)}>Edit</Button>
          <Popconfirm title="Delete this page?" onConfirm={() => remove(page)}>
            <Button danger type="link">Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2>Page access & images</h2>
          <p>Access rules apply to the page content API. Pages without a restriction remain public.</p>
        </div>
        <Button type="primary" onClick={() => openForm()}>Add page</Button>
      </div>
      <Table rowKey="_id" columns={columns} dataSource={pages} loading={loading} />
      <Modal
        title={editing ? "Edit page" : "Add page"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
        width={720}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item name="title" label="Page name" rules={[{ required: true }]}>
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="slug" label="Route key (without leading slash)" rules={[{ required: true }]}>
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="content" label="Page content" rules={[{ required: true }]}>
            <Input.TextArea rows={5} />
          </Form.Item>
          <Form.Item name="is_access_restricted" label="Restrict access" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="access_roles" label="Allowed roles">
            <Select mode="multiple" options={[
              { value: "USER", label: "Customer" },
              { value: "STAFF", label: "Staff" },
              { value: "ADMIN", label: "Admin" },
            ]} />
          </Form.Item>
          <Form.Item name="access_user_ids" label="Allowed account IDs">
            <Select mode="tags" tokenSeparators={[",", " "]} />
          </Form.Item>
          <Form.Item name="banner_url" label="Page image URL">
            <Input maxLength={2048} placeholder="Upload from Images & Media, or paste a URL" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
