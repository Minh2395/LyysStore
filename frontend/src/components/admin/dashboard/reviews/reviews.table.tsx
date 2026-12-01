"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Popconfirm,
  Rate,
  Space,
  Switch,
  Table,
  Tag,
  notification,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { useSession } from "next-auth/react";
import { sendRequest } from "@/utils/api";

interface ManagedReview {
  _id: string;
  author: { name: string };
  product: { name: string };
  rating: number;
  comment: string;
  likesCount: number;
  is_approved: boolean;
  createdAt: string;
}

const api = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/reviews`;

export default function ReviewsTable() {
  const { data: session } = useSession();
  const [reviews, setReviews] = useState<ManagedReview[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState("");

  const loadReviews = useCallback(async () => {
    if (!session?.access_token) return;
    await Promise.resolve();
    setLoading(true);
    try {
      const response = await sendRequest<{ data: ManagedReview[] }>({
        url: api,
        method: "GET",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      setReviews(response.data);
    } catch (error) {
      notification.error({
        message: "Không thể tải đánh giá",
        description:
          error instanceof Error ? error.message : "Đã xảy ra lỗi hệ thống.",
      });
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void Promise.resolve().then(loadReviews);
  }, [loadReviews]);

  const setApproval = async (review: ManagedReview, approved: boolean) => {
    if (!session?.access_token) return;
    setUpdatingId(review._id);
    try {
      await sendRequest({
        url: `${api}/${review._id}`,
        method: "PATCH",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body: { is_approved: approved },
      });
      setReviews((current) =>
        current.map((item) =>
          item._id === review._id ? { ...item, is_approved: approved } : item,
        ),
      );
      notification.success({ message: "Đã cập nhật trạng thái đánh giá." });
    } catch (error) {
      notification.error({
        message: "Không thể cập nhật đánh giá",
        description:
          error instanceof Error ? error.message : "Đã xảy ra lỗi hệ thống.",
      });
    } finally {
      setUpdatingId("");
    }
  };

  const removeReview = async (review: ManagedReview) => {
    if (!session?.access_token) return;
    try {
      await sendRequest({
        url: `${api}/${review._id}`,
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      setReviews((current) =>
        current.filter((item) => item._id !== review._id),
      );
      notification.success({ message: "Đã xóa đánh giá." });
    } catch (error) {
      notification.error({
        message: "Không thể xóa đánh giá",
        description:
          error instanceof Error ? error.message : "Đã xảy ra lỗi hệ thống.",
      });
    }
  };

  const columns: ColumnsType<ManagedReview> = [
    { title: "Sản phẩm", dataIndex: ["product", "name"], key: "product" },
    { title: "Người đánh giá", dataIndex: ["author", "name"], key: "author" },
    {
      title: "Số sao",
      dataIndex: "rating",
      key: "rating",
      render: (rating: number) => <Rate disabled value={rating} />,
    },
    {
      title: "Nội dung",
      dataIndex: "comment",
      key: "comment",
      render: (comment: string) => (
        <span className="admin-review-comment">{comment}</span>
      ),
    },
    { title: "Lượt thích", dataIndex: "likesCount", key: "likesCount" },
    {
      title: "Ngày gửi",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => new Date(date).toLocaleDateString("vi-VN"),
    },
    {
      title: "Trạng thái",
      key: "status",
      render: (_: unknown, review) => (
        <Space>
          <Tag color={review.is_approved ? "green" : "default"}>
            {review.is_approved ? "Đang hiển thị" : "Đã ẩn"}
          </Tag>
          <Switch
            checked={review.is_approved}
            loading={updatingId === review._id}
            onChange={(checked) => void setApproval(review, checked)}
            aria-label={
              review.is_approved ? "Ẩn đánh giá" : "Hiển thị đánh giá"
            }
          />
        </Space>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      render: (_: unknown, review) => (
        <Popconfirm
          title="Xóa đánh giá này?"
          description="Thao tác này không thể hoàn tác."
          okText="Xóa"
          cancelText="Hủy"
          onConfirm={() => void removeReview(review)}
        >
          <Button danger type="link">
            Xóa
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <section>
      <div className="admin-reviews-heading">
        <div>
          <h1>Quản lý đánh giá</h1>
          <p>Xem nội dung, điểm đánh giá, lượt thích và trạng thái hiển thị.</p>
        </div>
        <Button onClick={() => void loadReviews()} loading={loading}>
          Làm mới
        </Button>
      </div>
      <Table
        rowKey="_id"
        columns={columns}
        dataSource={reviews}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        scroll={{ x: 1000 }}
        locale={{ emptyText: "Chưa có đánh giá nào." }}
      />
    </section>
  );
}
