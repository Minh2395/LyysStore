"use client";

import { useEffect, useState } from "react";
import { Button, Modal, Space, Table, notification } from "antd";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";
import UserCreate from "./user.create";
import UserUpdate from "./user.update";
import UserDelete from "./user.delete";

// ======================
// TYPES
// ======================

interface IUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

const UserTable = () => {
  const { data: session, status } = useSession();

  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(false);

  const [openCreate, setOpenCreate] = useState(false);
  const [openUpdate, setOpenUpdate] = useState(false);
  const [dataUpdate, setDataUpdate] = useState<IUser | null>(null);

  const [openDelete, setOpenDelete] = useState(false);
  const [dataDelete, setDataDelete] = useState<IUser | null>(null);

  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);

  const getToken = () => session?.access_token;

  // ======================
  // FETCH USERS
  // ======================
  const fetchUsers = async (token: string) => {
    setLoading(true);

    try {
      const res = await sendRequest<any>({
        url: `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users`,
        method: "GET",
        queryParams: { current, pageSize },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const payload = res?.data;

      const list = payload?.results ?? [];

      setUsers(list);
      setTotal(payload?.meta?.total ?? list.length);
    } catch (err: any) {
      notification.error({
        message: "Lỗi hệ thống",
        description: err?.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // EFFECT (FIXED)
  // ======================
  useEffect(() => {
    if (status === "loading") return;

    const token = getToken();

    if (!token) return;

    fetchUsers(token);
  }, [session?.access_token, status, current, pageSize]);

  // ======================
  // TABLE COLUMNS
  // ======================
  const columns = [
    {
      title: "Họ và tên",
      dataIndex: "name",
    },
    {
      title: "Địa chỉ email",
      dataIndex: "email",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
    },
    {
      title: "Vai trò",
      dataIndex: "role",
      render: (role: string) =>
        role === "ADMIN"
          ? "Quản trị viên"
          : role === "STAFF"
            ? "Nhân viên"
            : "Khách hàng",
    },
    {
      title: "Thao tác",
      render: (_: any, record: IUser) => (
        <Space>
          {/* VIEW DETAIL */}
          <Button
            type="link"
            onClick={() => {
              console.log("VIEW USER:", record);
              // TODO: mở modal detail hoặc navigate
              // setDataView(record);
              // setOpenView(true);
            }}
          >
            Xem
          </Button>

          {/* EDIT */}
          <Button
            type="link"
            onClick={() => {
              setDataUpdate(record);
              setOpenUpdate(true);
            }}
          >
            Sửa
          </Button>

          {/* DELETE */}
          <Button
            danger
            type="link"
            onClick={() => {
              setDataDelete(record);
              setOpenDelete(true);
            }}
          >
            Xóa
          </Button>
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
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <span>Quản lý người dùng</span>

        <Button type="primary" onClick={() => setOpenCreate(true)}>
          Tạo người dùng
        </Button>
      </div>

      <Table
        bordered
        rowKey="_id"
        columns={columns}
        dataSource={users}
        loading={loading}
        pagination={{
          current,
          pageSize,
          total,
          showSizeChanger: true,
          onChange: (page, size) => {
            setCurrent(page);
            setPageSize(size || 10);
          },
        }}
      />

      <UserCreate
        open={openCreate}
        setOpen={setOpenCreate}
        reloadTable={() => {
          const token = getToken();
          if (token) fetchUsers(token);
        }}
      />

      <UserUpdate
        open={openUpdate}
        setOpen={setOpenUpdate}
        dataUpdate={dataUpdate}
        reloadTable={() => {
          const token = getToken();
          if (token) fetchUsers(token);
        }}
      />

      <UserDelete
        open={openDelete}
        setOpen={setOpenDelete}
        dataDelete={dataDelete}
        reloadTable={() => {
          const token = getToken();
          if (token) fetchUsers(token);
        }}
      />
    </>
  );
};

export default UserTable;
