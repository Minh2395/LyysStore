"use client";

import { useEffect, useState } from "react";
import { Button, Form, Input, notification } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/utils/api";
import AuthFlowLayout from "./auth-flow-layout";
import "../../static/css/auth/auth-flow.css";

interface RegisterResponse {
  data?: { _id?: string };
  message?: string;
}

interface RegisterVisualResponse {
  data: { image_url: string } | null;
}

export default function Register() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [visualImageUrl, setVisualImageUrl] = useState<string>();

  useEffect(() => {
    let active = true;
    const backend = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backend) {
      console.error(
        "NEXT_PUBLIC_BACKEND_URL is required to load Register media.",
      );
      return () => {
        active = false;
      };
    }
    const url = new URL(
      "/api/v1/pages/placements?route=%2Fauth%2Fregister&slot_key=auth-visual",
      backend,
    ).toString();

    void sendRequest<RegisterVisualResponse>({ url, method: "GET" })
      .then((response) => {
        const imagePath = response.data?.image_url;
        if (!active || !imagePath) return;
        setVisualImageUrl(
          /^https?:\/\//i.test(imagePath)
            ? imagePath
            : new URL(imagePath, backend).toString(),
        );
      })
      .catch((error: unknown) => {
        console.error(
          "Unable to load the Register page image placement.",
          error,
        );
      });

    return () => {
      active = false;
    };
  }, []);

  const onFinish = async (values: {
    email: string;
    password: string;
    name: string;
  }) => {
    setLoading(true);
    try {
      const response = await sendRequest<RegisterResponse>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/register`,
        method: "POST",
        body: values,
      });

      if (!response.data?._id) {
        notification.error({
          message: "Chưa thể tạo tài khoản",
          description: response.message || "Phản hồi từ máy chủ không hợp lệ.",
        });
        return;
      }

      notification.success({
        message: "Đăng ký thành công",
        description: "Mã xác minh đã được gửi đến email của bạn.",
      });
      router.push(`/verify/${response.data._id}`);
    } catch (error) {
      notification.error({
        message: "Đăng ký thất bại",
        description:
          error instanceof Error ? error.message : "Vui lòng thử lại sau.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFlowLayout
      eyebrow="Chào mừng đến với Lyys Store"
      title="Tạo tài khoản"
      description="Đăng ký để lưu lại lựa chọn và nhận những cập nhật dành riêng cho bạn."
      visualImageUrl={visualImageUrl}
    >
      <Form
        layout="vertical"
        onFinish={onFinish}
        autoComplete="on"
        className="auth-flow-form"
        requiredMark={false}
      >
        <Form.Item
          label="Họ và tên"
          name="name"
          rules={[{ required: true, message: "Vui lòng nhập họ và tên." }]}
        >
          <Input autoComplete="name" placeholder="Tên của bạn" />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Vui lòng nhập email." },
            { type: "email", message: "Email chưa đúng định dạng." },
          ]}
        >
          <Input autoComplete="email" placeholder="name@example.com" />
        </Form.Item>
        <Form.Item
          label="Mật khẩu"
          name="password"
          rules={[
            { required: true, message: "Vui lòng nhập mật khẩu." },
            { min: 6, message: "Mật khẩu cần có ít nhất 6 ký tự." },
          ]}
        >
          <Input.Password
            autoComplete="new-password"
            placeholder="Tối thiểu 6 ký tự"
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          block
          loading={loading}
          className="auth-flow-submit"
        >
          Tạo tài khoản
        </Button>
      </Form>
      <p className="auth-flow-footer">
        Đã có tài khoản? <Link href="/auth/login">Đăng nhập</Link>
      </p>
    </AuthFlowLayout>
  );
}
