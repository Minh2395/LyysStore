"use client";

import { useEffect, useState } from "react";
import { Modal, Form, Input, notification, Select, Button } from "antd";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

interface IUserCreateProps {
  open: boolean;
  setOpen: (v: boolean) => void;
  reloadTable: () => void;
}

const UserCreate = ({ open, setOpen, reloadTable }: IUserCreateProps) => {
  const [form] = Form.useForm();
  const { data: session } = useSession();

  const [loading, setLoading] = useState(false);

  const getToken = () => session?.access_token;

  // reset form khi đóng modal
  useEffect(() => {
    if (!open) {
      form.resetFields();
    }
  }, [open]);

  // submit form (CHUẨN ANT DESIGN)
  const handleCreate = async (values: any) => {
    const token = getToken();
    if (!token) {
      notification.error({
        message: "Thiếu thông tin đăng nhập",
      });
      return;
    }

    try {
      setLoading(true);

      console.log("CREATE USER PAYLOAD:", values);

      await sendRequest({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users`,
        method: "POST",
        body: values,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      notification.success({
        message: "Tạo người dùng thành công",
      });

      setOpen(false);
      form.resetFields();
      reloadTable();
    } catch (err: any) {
      notification.error({
        message: "Không thể tạo người dùng",
        description: err?.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Tạo người dùng"
      open={open}
      onCancel={() => setOpen(false)}
      footer={null}
      destroyOnClose
    >
      <Form layout="vertical" form={form} onFinish={handleCreate}>
        <Form.Item
          label="Họ và tên"
          name="name"
          rules={[{ required: true, message: "Vui lòng nhập họ và tên" }]}
        >
          <Input placeholder="Nhập họ và tên" />
        </Form.Item>

        <Form.Item
          label="Địa chỉ email"
          name="email"
          rules={[
            { required: true },
            { type: "email", message: "Địa chỉ email không hợp lệ" },
          ]}
        >
          <Input placeholder="Nhập email" />
        </Form.Item>

        <Form.Item label="Số điện thoại" name="phone">
          <Input placeholder="Nhập số điện thoại" />
        </Form.Item>

        <Form.Item
          label="Mật khẩu"
          name="password"
          rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
        >
          <Input.Password placeholder="Nhập mật khẩu" />
        </Form.Item>

        {/* FIX ROLE (SELECT thay vì INPUT) */}
        <Form.Item label="Vai trò" name="role" initialValue="user">
          <Select
            options={[
              { value: "USER", label: "Khách hàng" },
              { value: "ADMIN", label: "Quản trị viên" },
              { value: "STAFF", label: "Nhân viên" },
            ]}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Tạo người dùng
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default UserCreate;
