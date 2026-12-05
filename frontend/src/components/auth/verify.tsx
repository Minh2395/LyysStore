"use client";

import { useState } from "react";
import { Button, Form, Input, notification } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { sendRequest } from "@/utils/api";
import AuthFlowLayout from "./auth-flow-layout";
import "../../static/css/auth/auth-flow.css";

interface VerifyProps {
  id: string;
}

interface VerifyResponse {
  data?: { message?: string };
  message?: string | string[];
}

export default function Verify({ id }: VerifyProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { code: string }) => {
    setLoading(true);
    try {
      const response = await sendRequest<VerifyResponse>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/check-code`,
        method: "POST",
        body: { _id: id, code: values.code.trim() },
      });

      if (response.data) {
        notification.success({
          message: "Xác minh thành công",
          description: "Tài khoản của bạn đã sẵn sàng.",
        });
        router.push("/auth/login");
        return;
      }

      notification.error({
        message: "Mã xác minh chưa hợp lệ",
        description: Array.isArray(response.message)
          ? response.message.join(", ")
          : response.message || "Vui lòng kiểm tra lại mã trong email.",
      });
    } catch (error) {
      notification.error({
        message: "Không thể xác minh",
        description:
          error instanceof Error ? error.message : "Vui lòng thử lại sau.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthFlowLayout
      eyebrow="Bảo mật tài khoản"
      title="Xác minh email"
      description="Nhập mã đã được gửi đến email bạn dùng khi đăng ký."
    >
      <div className="auth-flow-steps">
        <span className="auth-flow-step-active">01</span>
        <span className="auth-flow-step-line" />
        <span>02 · Xác minh</span>
        <span className="auth-flow-step-line" />
        <span>03 · Hoàn tất</span>
      </div>
      <Form
        layout="vertical"
        onFinish={onFinish}
        className="auth-flow-form"
        requiredMark={false}
      >
        <Form.Item
          label="Mã xác minh"
          name="code"
          rules={[{ required: true, message: "Vui lòng nhập mã trong email." }]}
        >
          <Input
            autoComplete="one-time-code"
            placeholder="Nhập mã xác minh"
            size="large"
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          block
          loading={loading}
          className="auth-flow-submit"
        >
          Xác minh tài khoản
        </Button>
      </Form>
      <p className="auth-flow-footer">
        Đã xác minh rồi? <Link href="/auth/login">Đăng nhập</Link>
      </p>
    </AuthFlowLayout>
  );
}
