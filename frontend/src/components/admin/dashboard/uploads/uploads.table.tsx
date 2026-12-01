"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Image,
  Select,
  Space,
  Table,
  Typography,
  Upload,
  notification,
} from "antd";
import type { UploadFile } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { useSession } from "next-auth/react";
import { sendRequest, sendRequestFile } from "@/utils/api";

interface IUpload {
  _id: string;
  url: string;
  type: string;
  size: number;
  entity_type: string;
  entity_id: string;
  createdAt: string;
}

interface LinkedEntity {
  _id: string;
  name: string;
  slug?: string;
}

interface ManagedPage extends LinkedEntity {
  banner_url?: string;
}

const backend = process.env.NEXT_PUBLIC_BACKEND_URL;
const authHeaders = (token: string) => ({ Authorization: `Bearer ${token}` });

export default function UploadTable() {
  const { data: session } = useSession();
  const [uploads, setUploads] = useState<IUpload[]>([]);
  const [products, setProducts] = useState<LinkedEntity[]>([]);
  const [pages, setPages] = useState<ManagedPage[]>([]);
  const [entityType, setEntityType] = useState<"PRODUCT" | "PAGE">("PRODUCT");
  const [entityId, setEntityId] = useState<string>();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!session?.access_token) return;
    setLoading(true);
    try {
      const headers = authHeaders(session.access_token);
      const [uploadResponse, productResponse, pageResponse] = await Promise.all([
        sendRequest<{ data: IUpload[] }>({ url: `${backend}/api/v1/uploads`, method: "GET", headers }),
        sendRequest<{ data: LinkedEntity[] }>({ url: `${backend}/api/v1/products`, method: "GET", headers }),
        sendRequest<{ data: ManagedPage[] }>({ url: `${backend}/api/v1/pages`, method: "GET", headers }),
      ]);
      setUploads(uploadResponse.data);
      setProducts(productResponse.data);
      setPages(pageResponse.data);
    } catch (error) {
      notification.error({
        message: "Không thể tải thư viện hình ảnh",
        description: error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  }, [session?.access_token]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const uploadSelected = async () => {
    if (!session?.access_token) return;
    if (!entityId) {
      notification.warning({ message: "Vui lòng chọn sản phẩm hoặc trang trước." });
      return;
    }
    const files = fileList
      .map((item) => item.originFileObj)
      .filter((file): file is NonNullable<typeof file> => Boolean(file));
    if (!files.length) {
      notification.warning({ message: "Vui lòng chọn tệp ảnh hoặc thư mục trước." });
      return;
    }
    const body = new FormData();
    files.forEach((file) => body.append("files", file));
    body.append("entity_type", entityType);
    body.append("entity_id", entityId);
    setLoading(true);
    try {
      const response = await sendRequestFile<{ data: IUpload[] }>({
        url: `${backend}/api/v1/uploads/files`,
        method: "POST",
        body,
        headers: authHeaders(session.access_token),
      });
      if (entityType === "PAGE" && response.data[0]) {
        await sendRequest({
          url: `${backend}/api/v1/pages/${entityId}`,
          method: "PATCH",
          headers: authHeaders(session.access_token),
          body: { banner_url: response.data[0].url },
        });
      }
      setFileList([]);
      notification.success({ message: `Đã tải lên ${response.data.length} hình ảnh.` });
      await loadData();
    } catch (error) {
      notification.error({
        message: "Tải hình ảnh lên thất bại",
        description: error instanceof Error ? error.message : "Yêu cầu thất bại.",
      });
    } finally {
      setLoading(false);
    }
  };

  const entities = entityType === "PRODUCT" ? products : pages;
  const columns = [
    {
      title: "Xem trước",
      render: (_: unknown, record: IUpload) => (
        <Image width={56} height={56} src={`${backend}${record.url}`} alt="" style={{ objectFit: "cover" }} />
      ),
    },
    { title: "Đường dẫn", dataIndex: "url" },
    { title: "Gắn với", render: (_: unknown, record: IUpload) => `${record.entity_type === "PRODUCT" ? "Sản phẩm" : "Trang"} / ${record.entity_id}` },
    { title: "Dung lượng", dataIndex: "size", render: (size: number) => `${(size / 1024).toFixed(1)} KB` },
    { title: "Ngày tải lên", dataIndex: "createdAt", render: (value: string) => new Date(value).toLocaleString("vi-VN") },
  ];

  return (
    <>
      <Typography.Title level={3}>Hình ảnh và phương tiện</Typography.Title>
      <Typography.Paragraph>
        Tải lên một hình ảnh hoặc chọn cả thư mục. Ảnh tải lên cho trang sẽ thay thế ảnh bìa hiện tại.
      </Typography.Paragraph>
      <Space wrap style={{ marginBottom: 16 }}>
        <Select
          value={entityType}
          onChange={(value: "PRODUCT" | "PAGE") => {
            setEntityType(value);
            setEntityId(undefined);
          }}
          options={[
            { value: "PRODUCT", label: "Ảnh sản phẩm" },
            { value: "PAGE", label: "Ảnh bìa / ảnh trang" },
          ]}
        />
        <Select
          showSearch
          optionFilterProp="label"
          placeholder={`Chọn ${entityType === "PRODUCT" ? "sản phẩm" : "trang"}`}
          value={entityId}
          onChange={setEntityId}
          options={entities.map((entity) => ({
            value: entity._id,
            label: entity.name,
          }))}
          style={{ minWidth: 240 }}
        />
        <Upload
          multiple
          beforeUpload={() => false}
          fileList={fileList}
          onChange={({ fileList: nextList }) => setFileList(nextList)}
          onRemove={(file) => {
            setFileList((previous) => previous.filter((item) => item.uid !== file.uid));
            return true;
          }}
        >
          <Button icon={<UploadOutlined />}>Chọn tệp</Button>
        </Upload>
        <Upload
          directory
          multiple
          beforeUpload={() => false}
          fileList={[]}
          onChange={({ fileList: selected }) =>
            setFileList((previous) => [
              ...previous,
              ...selected.filter((file) => !previous.some((item) => item.uid === file.uid)),
            ])
          }
        >
          <Button>Chọn thư mục</Button>
        </Upload>
        <Button type="primary" loading={loading} onClick={uploadSelected}>
          Tải lên mục đã chọn ({fileList.length})
        </Button>
      </Space>
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={uploads}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        scroll={{ x: 900 }}
      />
    </>
  );
}
