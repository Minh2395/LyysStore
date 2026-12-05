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
import "@/static/css/admin/admin.uploads.css";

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
  name?: string;
  slug?: string;
}

interface ManagedPage {
  _id: string;
  title: string;
  slug: string;
  banner_url?: string;
}

interface ManagedRoute {
  _id: string;
  title: string;
  route_path: string;
}

interface PageImagePlacement {
  image_url: string;
}

const backend = process.env.NEXT_PUBLIC_BACKEND_URL;
const authHeaders = (token: string) => ({ Authorization: `Bearer ${token}` });

function resolveImageUrl(imageUrl: string) {
  if (/^https?:\/\//i.test(imageUrl) || !backend) return imageUrl;
  return new URL(imageUrl, backend).toString();
}

function getUploadErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Yêu cầu thất bại.";
}

export default function UploadTable() {
  const { data: session } = useSession();
  const accessToken = session?.access_token;
  const [uploads, setUploads] = useState<IUpload[]>([]);
  const [products, setProducts] = useState<LinkedEntity[]>([]);
  const [pages, setPages] = useState<ManagedPage[]>([]);
  const [routes, setRoutes] = useState<ManagedRoute[]>([]);
  const [routePlacementPreview, setRoutePlacementPreview] = useState<{
    route: string;
    slotKey: string;
    imageUrl: string;
  }>();
  const [entityType, setEntityType] = useState<"PRODUCT" | "PAGE" | "ROUTE">(
    "PRODUCT",
  );
  const [entityId, setEntityId] = useState<string>();
  const [slotKey, setSlotKey] = useState("auth-visual");
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(false);
  const firstSelectedFile = fileList[0]?.originFileObj;
  const [selectedFilePreview, setSelectedFilePreview] = useState<{
    file: File;
    url: string;
  }>();

  const loadData = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const headers = authHeaders(accessToken);
      const [uploadResponse, productResponse, pageResponse, routeResponse] =
        await Promise.all([
          sendRequest<{ data: IUpload[] }>({
            url: `${backend}/api/v1/uploads`,
            method: "GET",
            headers,
          }),
          sendRequest<{ data: LinkedEntity[] }>({
            url: `${backend}/api/v1/products`,
            method: "GET",
            headers,
          }),
          sendRequest<{ data: ManagedPage[] }>({
            url: `${backend}/api/v1/pages`,
            method: "GET",
            headers,
          }),
          sendRequest<{ data: ManagedRoute[] }>({
            url: `${backend}/api/v1/pages/routes`,
            method: "GET",
            headers,
          }),
        ]);
      setUploads(uploadResponse.data);
      setProducts(productResponse.data);
      setPages(pageResponse.data);
      setRoutes(routeResponse.data);
    } catch (error) {
      notification.error({
        message: "Không thể tải thư viện hình ảnh",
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
      if (active) void loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  useEffect(() => {
    if (!firstSelectedFile) return;

    const previewUrl = URL.createObjectURL(firstSelectedFile);
    const frame = window.requestAnimationFrame(() =>
      setSelectedFilePreview({ file: firstSelectedFile, url: previewUrl }),
    );
    return () => {
      window.cancelAnimationFrame(frame);
      URL.revokeObjectURL(previewUrl);
    };
  }, [firstSelectedFile]);

  const uploadSelected = async () => {
    if (!session?.access_token) return;
    if (!entityId) {
      notification.warning({
        message: "Vui lòng chọn sản phẩm, trang hoặc route trước.",
      });
      return;
    }
    const files = fileList
      .map((item) => item.originFileObj)
      .filter((file): file is NonNullable<typeof file> => Boolean(file));
    if (!files.length) {
      notification.warning({
        message: "Vui lòng chọn tệp ảnh hoặc thư mục trước.",
      });
      return;
    }
    const body = new FormData();
    files.forEach((file) => body.append("files", file));
    body.append("entity_type", entityType === "ROUTE" ? "PAGE" : entityType);
    body.append("entity_id", entityId);
    if (entityType === "ROUTE") {
      const route = routes.find((item) => item._id === entityId);
      if (!route) {
        notification.error({ message: "Route đã chọn không còn tồn tại." });
        return;
      }
      body.append("page_id", entityId);
      body.append("route", route.route_path);
      body.append("slot_key", slotKey);
    }
    setLoading(true);
    try {
      const response = await sendRequestFile<{ data: IUpload[] }>({
        url: `${backend}/api/v1/uploads/files`,
        method: "POST",
        body,
        headers: authHeaders(session.access_token),
      });
      if (entityType === "ROUTE" && response.data[0]) {
        const route = routes.find((item) => item._id === entityId);
        if (route) {
          setRoutePlacementPreview({
            route: route.route_path,
            slotKey,
            imageUrl: resolveImageUrl(response.data[0].url),
          });
        }
      }
      if (entityType === "PAGE" && response.data[0]) {
        await sendRequest({
          url: `${backend}/api/v1/pages/${entityId}`,
          method: "PATCH",
          headers: authHeaders(session.access_token),
          body: { banner_url: response.data[0].url },
        });
      }
      setFileList([]);
      notification.success({
        message: `Đã tải lên ${response.data.length} hình ảnh.`,
      });
      await loadData();
    } catch (error) {
      notification.error({
        message: "Tải hình ảnh lên thất bại",
        description: getUploadErrorMessage(error),
      });
    } finally {
      setLoading(false);
    }
  };

  const entityOptions =
    entityType === "PRODUCT"
      ? products.map((entity) => ({
          value: entity._id,
          label: entity.name || entity._id,
        }))
      : entityType === "PAGE"
        ? pages.map((page) => ({
            value: page._id,
            label: `${page.title} · /${page.slug}`,
          }))
        : routes.map((route) => ({
            value: route._id,
            label: `${route.title} · ${route.route_path}`,
          }));
  const selectedPage =
    entityType === "PAGE"
      ? pages.find((page) => page._id === entityId)
      : undefined;
  const selectedRoute =
    entityType === "ROUTE"
      ? routes.find((route) => route._id === entityId)
      : undefined;
  const selectedRoutePath = selectedRoute?.route_path;
  useEffect(() => {
    const backendUrl = backend;
    if (!selectedRoutePath || !backendUrl) return;

    let active = true;
    const query = new URLSearchParams({
      route: selectedRoutePath,
      slot_key: slotKey,
    });
    void sendRequest<{ data: PageImagePlacement | null }>({
      url: `${backendUrl}/api/v1/pages/placements?${query.toString()}`,
      method: "GET",
    })
      .then((response) => {
        if (!active || !response.data?.image_url) return;
        setRoutePlacementPreview({
          route: selectedRoutePath,
          slotKey,
          imageUrl: resolveImageUrl(response.data.image_url),
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        notification.error({
          message: "Không thể tải ảnh ở vị trí đã chọn",
          description: getUploadErrorMessage(error),
        });
      });

    return () => {
      active = false;
    };
  }, [selectedRoutePath, slotKey]);
  const activeRouteImagePreview =
    selectedRoute &&
    routePlacementPreview?.route === selectedRoute.route_path &&
    routePlacementPreview.slotKey === slotKey
      ? routePlacementPreview.imageUrl
      : undefined;
  const bannerPreview = selectedPage?.banner_url
    ? selectedPage.banner_url.startsWith("http")
      ? selectedPage.banner_url
      : `${backend}${selectedPage.banner_url}`
    : undefined;
  const selectedImagePreview =
    firstSelectedFile && selectedFilePreview?.file === firstSelectedFile
      ? selectedFilePreview.url
      : undefined;
  const columns = [
    {
      title: "Xem trước",
      render: (_: unknown, record: IUpload) => (
        <Image
          width={56}
          height={56}
          src={`${backend}${record.url}`}
          alt=""
          style={{ objectFit: "cover" }}
        />
      ),
    },
    { title: "Đường dẫn", dataIndex: "url" },
    {
      title: "Gắn với",
      render: (_: unknown, record: IUpload) => {
        const page = pages.find((item) => item._id === record.entity_id);
        const route = routes.find((item) => item._id === record.entity_id);
        const product = products.find((item) => item._id === record.entity_id);
        return record.entity_type === "PRODUCT"
          ? `Sản phẩm / ${product?.name || record.entity_id}`
          : `Trang / ${page?.title || route?.title || record.entity_id}`;
      },
    },
    {
      title: "Dung lượng",
      dataIndex: "size",
      render: (size: number) => `${(size / 1024).toFixed(1)} KB`,
    },
    {
      title: "Ngày tải lên",
      dataIndex: "createdAt",
      render: (value: string) => new Date(value).toLocaleString("vi-VN"),
    },
  ];

  return (
    <>
      <Typography.Title level={3}>Hình ảnh và phương tiện</Typography.Title>
      <Typography.Paragraph>
        Chọn sản phẩm, trang nội dung hoặc route ứng dụng. Ảnh route được gắn
        vào vị trí đã chọn; với trang nội dung, ảnh đầu tiên thay ảnh bìa hiện
        tại.
      </Typography.Paragraph>
      <Space wrap style={{ marginBottom: 16 }}>
        <Select
          value={entityType}
          onChange={(value: "PRODUCT" | "PAGE" | "ROUTE") => {
            setEntityType(value);
            setEntityId(undefined);
          }}
          options={[
            { value: "PRODUCT", label: "Ảnh sản phẩm" },
            { value: "PAGE", label: "Ảnh bìa / ảnh trang" },
            { value: "ROUTE", label: "Ảnh vị trí trên route" },
          ]}
        />
        <Select
          showSearch
          optionFilterProp="label"
          placeholder={`Chọn ${
            entityType === "PRODUCT"
              ? "sản phẩm"
              : entityType === "PAGE"
                ? "trang"
                : "route"
          }`}
          value={entityId}
          onChange={setEntityId}
          options={entityOptions}
          style={{ minWidth: 240 }}
        />
        {entityType === "ROUTE" && (
          <Select
            aria-label="Vị trí ảnh trên route"
            value={slotKey}
            onChange={setSlotKey}
            options={[
              { value: "auth-visual", label: "Ảnh thương hiệu (auth-visual)" },
            ]}
            style={{ minWidth: 230 }}
          />
        )}
        <Upload
          multiple
          beforeUpload={() => false}
          fileList={fileList}
          onChange={({ fileList: nextList }) => setFileList(nextList)}
          onRemove={(file) => {
            setFileList((previous) =>
              previous.filter((item) => item.uid !== file.uid),
            );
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
              ...selected.filter(
                (file) => !previous.some((item) => item.uid === file.uid),
              ),
            ])
          }
        >
          <Button>Chọn thư mục</Button>
        </Upload>
        <Button type="primary" loading={loading} onClick={uploadSelected}>
          Tải lên mục đã chọn ({fileList.length})
        </Button>
      </Space>
      {selectedPage && (
        <section className="upload-placement" aria-live="polite">
          <div className="upload-placement-copy">
            <span className="upload-placement-eyebrow">Vị trí hiển thị</span>
            <h3>{selectedPage.title}</h3>
            <p>
              <strong>Ảnh bìa · Hero Banner (đầu trang)</strong>
              <br />
              {firstSelectedFile
                ? `Ảnh đầu tiên (${firstSelectedFile.name}) sẽ thay ảnh bìa hiện tại trong trường `
                : "Ảnh bìa hiện tại nằm trong trường "}
              <code>banner_url</code> của trang{" "}
              <code>/{selectedPage.slug}</code>. Các ảnh còn lại chỉ được lưu
              trong thư viện, không tạo thêm vị trí hiển thị.
            </p>
          </div>
          <div
            className="upload-page-wireframe"
            aria-label={`Sơ đồ vị trí ảnh bìa của trang ${selectedPage.title}`}
          >
            <div className="upload-wireframe-nav">ĐẦU TRANG</div>
            <div className="upload-wireframe-hero">
              {selectedImagePreview || bannerPreview ? (
                <Image
                  src={selectedImagePreview || bannerPreview}
                  alt={
                    selectedImagePreview
                      ? "Ảnh sẽ thay vào vị trí hero banner"
                      : "Ảnh bìa đang dùng"
                  }
                  preview={false}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span>ẢNH BÌA · HERO BANNER · ĐẦU TRANG</span>
              )}
              {selectedImagePreview && (
                <span className="upload-wireframe-preview-label">
                  ẢNH ĐANG CHỌN
                </span>
              )}
            </div>
            <div className="upload-wireframe-content">
              <span />
              <span />
              <span />
            </div>
            <div className="upload-wireframe-footer">NỘI DUNG TRANG</div>
          </div>
        </section>
      )}
      {selectedRoute && (
        <section className="upload-placement" aria-live="polite">
          <div className="upload-placement-copy">
            <span className="upload-placement-eyebrow">Vị trí hiển thị</span>
            <h3>{selectedRoute.title}</h3>
            <p>
              Route <code>{selectedRoute.route_path}</code> · vị trí{" "}
              <code>{slotKey}</code>. Ảnh đầu tiên được tải lên sẽ hiển thị tại
              vị trí này.
            </p>
          </div>
          <div
            className="upload-page-wireframe"
            aria-label={`Sơ đồ vị trí ảnh của route ${selectedRoute.route_path}`}
          >
            <div className="upload-wireframe-nav">GIAO DIỆN</div>
            <div className="upload-wireframe-hero">
              {selectedImagePreview || activeRouteImagePreview ? (
                <Image
                  src={selectedImagePreview || activeRouteImagePreview}
                  alt={
                    selectedImagePreview
                      ? "Ảnh sẽ thay vào vị trí đã chọn"
                      : "Ảnh đang hiển thị ở vị trí đã chọn"
                  }
                  preview={false}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span>ẢNH THƯƠNG HIỆU · {slotKey}</span>
              )}
              {selectedImagePreview && (
                <span className="upload-wireframe-preview-label">
                  ẢNH ĐANG CHỌN
                </span>
              )}
            </div>
            <div className="upload-wireframe-content">
              <span />
              <span />
              <span />
            </div>
            <div className="upload-wireframe-footer">NỘI DUNG TRANG</div>
          </div>
        </section>
      )}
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
