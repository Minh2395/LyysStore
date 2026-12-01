"use client";

import { Modal, notification, Button } from "antd";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

interface IUser {
  _id: string;
  name: string;
}

interface IProps {
  open: boolean;
  setOpen: (v: boolean) => void;
  reloadTable?: () => void;
  dataDelete: IUser | null;
}

const UserDelete = ({ open, setOpen, reloadTable, dataDelete }: IProps) => {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);

  const getToken = () => session?.access_token;

  const handleDelete = async () => {
    const token = getToken();

    if (!token) {
      notification.error({
        message: "Thiếu thông tin đăng nhập",
      });
      return;
    }

    if (!dataDelete?._id) {
      notification.error({
        message: "Thiếu thông tin người dùng",
      });
      return;
    }

    try {
      setLoading(true);

      await sendRequest({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users/${dataDelete._id}`,
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      notification.success({
        message: "Đã xóa người dùng",
        description: `Người dùng ${dataDelete.name} đã được xóa.`,
      });

      setOpen(false);
      reloadTable?.();
    } catch (err: any) {
      notification.error({
        message: "Không thể xóa người dùng",
        description: err?.message || "Vui lòng thử lại.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Xóa người dùng"
      open={open}
      onCancel={() => setOpen(false)}
      footer={null}
      destroyOnClose
    >
      <div style={{ marginBottom: 16 }}>
        Bạn có chắc muốn xóa người dùng <b>{dataDelete?.name}</b> không?
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <Button onClick={() => setOpen(false)} style={{ flex: 1 }}>
          Hủy
        </Button>

        <Button
          danger
          type="primary"
          loading={loading}
          onClick={handleDelete}
          style={{ flex: 1 }}
        >
          Xóa
        </Button>
      </div>
    </Modal>
  );
};

export default UserDelete;
