"use client";

import { useHasMounted } from "@/utils/customHook";
import { Button, Form, Input, Modal, notification, Steps } from "antd";
import {
  SmileOutlined,
  SolutionOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import { sendRequest } from "@/utils/api";
import "../../static/css/auth/auth-flow.css";
import type { Dispatch, SetStateAction } from "react";

// ======================
// TYPES
// ======================

interface IBackendRes<T> {
  data?: T;
  message?: string;
}

interface ModalChangePasswordProps {
  isModalOpen: boolean;
  setIsModalOpen: Dispatch<SetStateAction<boolean>>;
}

const ModalChangePassword = ({
  isModalOpen,
  setIsModalOpen,
}: ModalChangePasswordProps) => {
  const [current, setCurrent] = useState(0);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  const hasMounted = useHasMounted();

  if (!hasMounted) return null;

  // ======================
  // STEP 1: REQUEST RESET EMAIL
  // ======================
  const onFinishStep0 = async (values: { email: string }) => {
    setLoading(true);

    try {
      const res = await sendRequest<IBackendRes<{ email?: string }>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/retry-password`,
        method: "POST",
        body: {
          email: values.email,
        },
      });

      if (res.data) {
        setUserEmail(res.data.email || values.email);
        setCurrent(1);

        notification.success({
          message: "Success",
          description: "OTP đã được gửi tới email",
        });
      } else {
        notification.error({
          message: "Error",
          description: res?.message || "Cannot send reset code",
        });
      }
    } catch (error) {
      notification.error({
        message: "System error",
        description:
          error instanceof Error ? error.message : "Vui lòng thử lại sau.",
      });
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // STEP 2: RESET PASSWORD
  // ======================
  const onFinishStep1 = async (values: {
    code: string;
    password: string;
    confirmPassword: string;
  }) => {
    setLoading(true);

    try {
      const res = await sendRequest<IBackendRes<{ message?: string }>>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/auth/change-password`,
        method: "POST",
        body: {
          code: values.code,
          password: values.password,
          confirmPassword: values.confirmPassword,
          email: userEmail,
        },
      });

      if (res.data) {
        setCurrent(2);

        notification.success({
          message: "Success",
          description: "Đổi mật khẩu thành công",
        });
      } else {
        notification.error({
          message: "Error",
          description: res?.message || "Invalid request",
        });
      }
    } catch (error) {
      notification.error({
        message: "System error",
        description:
          error instanceof Error ? error.message : "Vui lòng thử lại sau.",
      });
    } finally {
      setLoading(false);
    }
  };

  // reset modal
  const resetModal = () => {
    setIsModalOpen(false);
    setCurrent(0);
    setUserEmail("");
    form.resetFields();
  };

  return (
    <Modal
      title="Quên mật khẩu"
      width={680}
      className="forgot-password-modal"
      open={isModalOpen}
      onCancel={resetModal}
      footer={null}
      maskClosable={false}
    >
      <Steps
        className="auth-flow-steps"
        current={current}
        items={[
          { title: "Email", icon: <UserOutlined /> },
          { title: "Xác minh", icon: <SolutionOutlined /> },
          { title: "Hoàn tất", icon: <SmileOutlined /> },
        ]}
      />

      <div className="auth-flow-modal-visual">
        <span>
          Vị trí hình ảnh Lyys Store · có thể thay bằng banner của bạn
        </span>
      </div>

      {/* STEP 0 */}
      {current === 0 && (
        <>
          <p className="auth-flow-modal-description">
            Nhập email đã đăng ký để nhận mã khôi phục mật khẩu.
          </p>

          <Form
            form={form}
            onFinish={onFinishStep0}
            layout="vertical"
            className="auth-flow-form"
          >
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

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="auth-flow-submit"
              >
                Gửi mã xác minh
              </Button>
            </Form.Item>
          </Form>
        </>
      )}

      {/* STEP 1 */}
      {current === 1 && (
        <>
          <p className="auth-flow-modal-description">
            Nhập mã OTP trong email và tạo mật khẩu mới.
          </p>

          <Form
            onFinish={onFinishStep1}
            layout="vertical"
            className="auth-flow-form"
          >
            <Form.Item
              label="Mã xác minh"
              name="code"
              rules={[
                { required: true, message: "Vui lòng nhập mã xác minh." },
              ]}
            >
              <Input autoComplete="one-time-code" />
            </Form.Item>

            <Form.Item
              label="Mật khẩu mới"
              name="password"
              rules={[
                { required: true, message: "Vui lòng nhập mật khẩu." },
                { min: 6, message: "Mật khẩu cần có ít nhất 6 ký tự." },
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>

            <Form.Item
              label="Xác nhận mật khẩu"
              name="confirmPassword"
              dependencies={["password"]}
              rules={[
                { required: true, message: "Vui lòng xác nhận mật khẩu." },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Mật khẩu chưa khớp."));
                  },
                }),
              ]}
            >
              <Input.Password />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                className="auth-flow-submit"
              >
                Cập nhật mật khẩu
              </Button>
            </Form.Item>
          </Form>
        </>
      )}

      {/* STEP 2 */}
      {current === 2 && (
        <div className="auth-flow-modal-description">
          <p>Đổi mật khẩu thành công. Vui lòng đăng nhập lại.</p>

          <Button
            type="primary"
            onClick={resetModal}
            className="auth-flow-submit"
          >
            Hoàn tất
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default ModalChangePassword;
