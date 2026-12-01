"use client";

import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Image,
  Input,
  notification,
  Popconfirm,
  Row,
  Space,
  Spin,
  Tag,
  Typography,
} from "antd";
import {
  CheckCircleOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  SaveOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { useSession } from "next-auth/react";
import { sendRequest, sendRequestFile } from "@/utils/api";
import "@/static/css/users/users.content.profile.css";

interface Profile {
  name: string;
  email: string;
  phone?: string;
}

interface ProfileImage {
  _id: string;
  url: string;
  size?: number;
  createdAt?: string;
  previewUrl?: string;
  pending?: boolean;
}

const backend = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
const profileUrl = `${backend}/api/v1/users/profile/me`;
const profileImagesUrl = `${backend}/api/v1/uploads/profile`;

function requestError(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    return String(error.message);
  }
  return "Request failed. Please try again.";
}

function getImageName(image: ProfileImage, index: number) {
  const fileName = image.url.split("/").pop();
  return fileName ? decodeURIComponent(fileName) : `Ảnh ${index + 1}`;
}

function getImageUrl(image: ProfileImage) {
  if (image.previewUrl) return image.previewUrl;
  if (/^https?:\/\//i.test(image.url)) return image.url;
  return `${backend}${image.url}`;
}

export default function UsersContentProfile() {
  const { data: session, status } = useSession();
  const [form] = Form.useForm<Profile>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [images, setImages] = useState<ProfileImage[]>([]);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingIds, setUploadingIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [addingImage, setAddingImage] = useState(false);
  const imageInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const addImageInput = useRef<HTMLInputElement | null>(null);
  const objectUrls = useRef(new Set<string>());
  const accessToken = session?.access_token;

  const makePreviewUrl = (file: File) => {
    const url = URL.createObjectURL(file);
    objectUrls.current.add(url);
    return url;
  };

  const releasePreviewUrl = (url?: string) => {
    if (!url || !objectUrls.current.has(url)) return;
    URL.revokeObjectURL(url);
    objectUrls.current.delete(url);
  };

  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.current.clear();
    },
    [],
  );

  useEffect(() => {
    if (status === "loading") return;
    if (status !== "authenticated" || !accessToken) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    Promise.all([
      sendRequest<{ data: Profile }>({
        url: profileUrl,
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
      sendRequest<{ data: ProfileImage[] }>({
        url: profileImagesUrl,
        method: "GET",
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    ])
      .then(([profileResponse, imageResponse]) => {
        if (!active) return;
        setProfile(profileResponse.data);
        form.setFieldsValue(profileResponse.data);
        setImages(imageResponse.data);
      })
      .catch((error: unknown) => {
        if (active) {
          notification.error({
            message: "Không thể tải thông tin cá nhân",
            description: requestError(error),
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken, form, status]);

  const toggleBusyId = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    imageId: string,
    busy: boolean,
  ) => {
    setter((previous) => {
      const next = new Set(previous);
      if (busy) next.add(imageId);
      else next.delete(imageId);
      return next;
    });
  };

  const validateImage = (file: File) => {
    if (!file.type.startsWith("image/")) {
      notification.error({ message: "Chọn một tệp hình ảnh hợp lệ" });
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      notification.error({ message: "Kích thước ảnh không được vượt quá 10 MB" });
      return false;
    }
    return true;
  };

  const replaceImage = async (image: ProfileImage, file: File) => {
    if (!accessToken || !validateImage(file)) return;
    const previewUrl = makePreviewUrl(file);
    toggleBusyId(setUploadingIds, image._id, true);
    setImages((current) =>
      current.map((item) =>
        item._id === image._id ? { ...item, previewUrl, pending: true } : item,
      ),
    );

    const body = new FormData();
    body.append("file", file);
    try {
      const response = await sendRequestFile<{ data: ProfileImage }>({
        url: `${profileImagesUrl}/${image._id}`,
        method: "PATCH",
        headers: { Authorization: `Bearer ${accessToken}` },
        body,
      });
      setImages((current) =>
        current.map((item) =>
          item._id === image._id ? response.data : item,
        ),
      );
      notification.success({ message: "Đã thay đổi ảnh" });
    } catch (error) {
      setImages((current) =>
        current.map((item) =>
          item._id === image._id
            ? { ...image, previewUrl: undefined, pending: false }
            : item,
        ),
      );
      notification.error({
        message: "Không thể thay đổi ảnh",
        description: requestError(error),
      });
    } finally {
      releasePreviewUrl(previewUrl);
      toggleBusyId(setUploadingIds, image._id, false);
    }
  };

  const addImage = async (file?: File) => {
    if (!file || !accessToken || !validateImage(file)) return;
    const previewUrl = makePreviewUrl(file);
    const pendingId = `pending-${Date.now()}-${Math.random()}`;
    setImages((current) => [
      {
        _id: pendingId,
        url: previewUrl,
        previewUrl,
        pending: true,
        size: file.size,
      },
      ...current,
    ]);
    setAddingImage(true);
    const body = new FormData();
    body.append("file", file);
    try {
      const response = await sendRequestFile<{ data: ProfileImage }>({
        url: profileImagesUrl,
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body,
      });
      setImages((current) =>
        current.map((image) =>
          image._id === pendingId ? response.data : image,
        ),
      );
      notification.success({ message: "Đã tải ảnh lên" });
    } catch (error) {
      setImages((current) => current.filter((image) => image._id !== pendingId));
      notification.error({
        message: "Không thể tải ảnh lên",
        description: requestError(error),
      });
    } finally {
      releasePreviewUrl(previewUrl);
      setAddingImage(false);
    }
  };

  const deleteImage = async (image: ProfileImage) => {
    if (!accessToken) return;
    toggleBusyId(setDeletingIds, image._id, true);
    try {
      await sendRequest({
        url: `${profileImagesUrl}/${image._id}`,
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setImages((current) => current.filter((item) => item._id !== image._id));
      releasePreviewUrl(image.previewUrl);
      notification.success({ message: "Đã xóa ảnh" });
    } catch (error) {
      notification.error({
        message: "Không thể xóa ảnh",
        description: requestError(error),
      });
    } finally {
      toggleBusyId(setDeletingIds, image._id, false);
    }
  };

  const save = async (values: Profile) => {
    if (!accessToken) return;
    const normalized: Profile = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone?.trim() || "",
    };
    setSaving(true);
    try {
      await sendRequest({
        url: profileUrl,
        method: "PATCH",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: normalized,
      });
      setProfile(normalized);
      form.setFieldsValue(normalized);
      setDirty(false);
      notification.success({ message: "Đã lưu thông tin cá nhân" });
    } catch (error) {
      notification.error({
        message: "Không thể lưu thông tin",
        description: requestError(error),
      });
    } finally {
      setSaving(false);
    }
  };

  const cancelChanges = () => {
    if (profile) form.setFieldsValue(profile);
    setDirty(false);
  };

  if (loading || status === "loading") {
    return <Spin className="profile-loading" size="large" />;
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <Card className="profile-card">
          <Typography.Text type="danger">
            Không thể hiển thị thông tin cá nhân. Vui lòng tải lại trang.
          </Typography.Text>
        </Card>
      </div>
    );
  }

  const primaryImage = images.find((image) => !image.pending) ?? images[0];

  return (
    <main className="profile-page">
      <header className="profile-page-heading">
        <div>
          <Typography.Title level={1}>Trang thông tin cá nhân</Typography.Title>
          <Typography.Paragraph>
            Quản lý thông tin liên hệ và những hình ảnh đã lưu.
          </Typography.Paragraph>
        </div>
        {dirty && (
          <Tag color="gold" icon={<EditOutlined />}>
            Có thay đổi chưa lưu
          </Tag>
        )}
      </header>

      <Card className="profile-card profile-hero-card" bordered={false}>
        <div className="profile-cover" aria-hidden="true" />
        <div className="profile-hero-content">
          <Avatar
            className="profile-avatar"
            size={88}
            src={primaryImage ? getImageUrl(primaryImage) : undefined}
          >
            {profile.name.trim().charAt(0).toUpperCase()}
          </Avatar>
          <div className="profile-hero-details">
            <Typography.Title level={3}>{profile.name}</Typography.Title>
            <Typography.Text type="secondary">{profile.email}</Typography.Text>
          </div>
          <Tag color="blue" icon={<CheckCircleOutlined />}>
            Tài khoản khách hàng
          </Tag>
        </div>
      </Card>

      <Card
        className="profile-card"
        title={
          <div className="profile-section-heading">
            <div>
              <Typography.Title level={4}>Thông tin cơ bản</Typography.Title>
              <Typography.Text type="secondary">
                Cập nhật thông tin liên hệ của bạn.
              </Typography.Text>
            </div>
            {dirty && <Tag color="gold">Chưa lưu</Tag>}
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={save}
          onValuesChange={(_, values: Profile) => {
            setDirty(
              Boolean(
                profile &&
                  (values.name !== profile.name ||
                    values.email !== profile.email ||
                    (values.phone ?? "") !== (profile.phone ?? "")),
              ),
            );
          }}
        >
          <Row gutter={[20, 0]}>
            <Col xs={24} md={12}>
              <Form.Item
                name="name"
                label="Họ và tên"
                rules={[
                  { required: true, whitespace: true, message: "Vui lòng nhập họ tên" },
                  { max: 255, message: "Họ tên không được vượt quá 255 ký tự" },
                ]}
              >
                <Input autoComplete="name" maxLength={255} placeholder="Họ và tên" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, type: "email", message: "Vui lòng nhập email hợp lệ" },
                  { max: 320, message: "Email không được vượt quá 320 ký tự" },
                ]}
              >
                <Input autoComplete="email" maxLength={320} placeholder="Email" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="phone"
                label="Số điện thoại"
                rules={[{ max: 64, message: "Số điện thoại không được vượt quá 64 ký tự" }]}
              >
                <Input autoComplete="tel" maxLength={64} placeholder="Số điện thoại" />
              </Form.Item>
            </Col>
          </Row>

          <div className="profile-action-bar">
            <Typography.Text type="secondary" aria-live="polite">
              {dirty ? "Bạn có thay đổi chưa được lưu." : "Thông tin đã được lưu."}
            </Typography.Text>
            <Space>
              <Button
                icon={<CloseOutlined />}
                disabled={!dirty || saving}
                onClick={cancelChanges}
              >
                Hủy thay đổi
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                htmlType="submit"
                loading={saving}
                disabled={!dirty}
              >
                Lưu thông tin
              </Button>
            </Space>
          </div>
        </Form>
      </Card>

      <Card
        className="profile-card"
        title={
          <div className="profile-section-heading">
            <div>
              <Typography.Title level={4}>Ảnh đã lưu</Typography.Title>
              <Typography.Text type="secondary">
                Thay ảnh hoặc xóa ảnh khỏi bộ sưu tập cá nhân.
              </Typography.Text>
            </div>
            <Tag>{images.length} ảnh</Tag>
          </div>
        }
        extra={
          <>
            <input
              ref={addImageInput}
              className="profile-file-input"
              type="file"
              accept="image/*"
              aria-label="Chọn ảnh cá nhân mới"
              disabled={addingImage}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                void addImage(file);
              }}
            />
            <Button
              type="primary"
              ghost
              icon={<UploadOutlined />}
              loading={addingImage}
              disabled={addingImage}
              aria-label="Thêm ảnh cá nhân"
              onClick={() => addImageInput.current?.click()}
            >
              Thêm ảnh
            </Button>
          </>
        }
      >
        {images.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Bạn chưa lưu ảnh nào."
          />
        ) : (
          <div className="profile-image-grid">
            {images.map((image, index) => {
              const imageName = getImageName(image, index);
              const busy =
                uploadingIds.has(image._id) || deletingIds.has(image._id);
              return (
                <Card
                  key={image._id}
                  className={`profile-image-card${image.pending ? " is-pending" : ""}`}
                  size="small"
                  cover={
                    <div className="profile-image-frame">
                      <Image
                        src={getImageUrl(image)}
                        alt={imageName}
                        preview={!image.pending}
                        className="profile-gallery-image"
                      />
                      {busy && (
                        <div className="profile-image-progress" role="status">
                          <Spin />
                          <span>
                            {uploadingIds.has(image._id)
                              ? "Đang cập nhật ảnh…"
                              : "Đang xóa ảnh…"}
                          </span>
                        </div>
                      )}
                      {image.pending && !busy && (
                        <Tag className="profile-image-pending-tag" color="processing">
                          Đang tải ảnh…
                        </Tag>
                      )}
                    </div>
                  }
                >
                  <Typography.Text
                    className="profile-image-name"
                    title={imageName}
                    ellipsis
                  >
                    {imageName}
                  </Typography.Text>
                  <input
                    ref={(element) => {
                      imageInputs.current[image._id] = element;
                    }}
                    className="profile-file-input"
                    type="file"
                    accept="image/*"
                    aria-label={`Chọn ảnh thay thế cho ${imageName}, ảnh ${index + 1}`}
                    disabled={busy}
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (file) void replaceImage(image, file);
                    }}
                  />
                  <div className="profile-image-actions">
                    <Button
                      icon={<EditOutlined />}
                      aria-label={`Thay đổi ảnh ${imageName}, ảnh ${index + 1}`}
                      disabled={busy || image.pending}
                      loading={uploadingIds.has(image._id)}
                      onClick={() => imageInputs.current[image._id]?.click()}
                    >
                      Thay đổi ảnh
                    </Button>
                    <Popconfirm
                      title="Xóa ảnh này?"
                      description="Ảnh sẽ bị xóa khỏi bộ sưu tập của bạn."
                      okText="Xóa ảnh"
                      cancelText="Giữ lại"
                      okButtonProps={{ danger: true, loading: deletingIds.has(image._id) }}
                      onConfirm={() => deleteImage(image)}
                      disabled={busy || image.pending}
                    >
                      <Button
                        danger
                        icon={<DeleteOutlined />}
                        aria-label={`Xóa ảnh ${imageName}, ảnh ${index + 1}`}
                        disabled={busy || image.pending}
                        loading={deletingIds.has(image._id)}
                      >
                        Xóa ảnh
                      </Button>
                    </Popconfirm>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>
    </main>
  );
}
