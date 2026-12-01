"use client";

import { Alert, Spin } from "antd";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export interface AnalyticsProduct {
  _id: string;
  name: string;
  status?: string;
  base_price?: number;
  category_id?: string | { name?: string } | null;
  createdAt?: string;
}

export interface AnalyticsCustomer {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  account_type?: string;
  is_active?: boolean;
  createdAt?: string;
}

export interface AnalyticsOrder {
  _id: string;
  order_code?: string;
  user_id?: string;
  items?: Array<{ product_name?: string; quantity?: number; total_price?: number }>;
  total?: number;
  status?: string;
  payment_status?: string;
  createdAt?: string;
}

export interface AnalyticsData {
  products: AnalyticsProduct[];
  customers: AnalyticsCustomer[];
  orders: AnalyticsOrder[];
}

interface AnalyticsState {
  data: AnalyticsData | null;
  loading: boolean;
  error: string | null;
}

interface ApiObject {
  data?: unknown;
  results?: unknown;
  items?: unknown;
  meta?: { pages?: number };
}

const toApiObject = (value: unknown): ApiObject =>
  typeof value === "object" && value !== null ? (value as ApiObject) : {};

const unwrap = (payload: unknown) => toApiObject(payload).data ?? payload;

const getList = <T,>(payload: unknown): T[] => {
  const data = unwrap(payload);
  if (Array.isArray(data)) return data;
  const object = toApiObject(data);
  if (Array.isArray(object.results)) return object.results as T[];
  if (Array.isArray(object.items)) return object.items as T[];
  return [];
};

const getUsers = async (backend: string, token: string) => {
  const pageSize = 100;
  const requestPage = async (page: number) => {
    const response = await fetch(
      `${backend}/api/v1/users?current=${page}&pageSize=${pageSize}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    if (!response.ok) throw new Error("Không thể tải dữ liệu phân tích khách hàng.");
    return response.json();
  };

  const firstPayload = await requestPage(1);
  const firstData = toApiObject(unwrap(firstPayload));
  const customers = getList<AnalyticsCustomer>(firstPayload);
  const pages = Math.max(1, Number(firstData?.meta?.pages ?? 1));

  if (pages > 1) {
    const remaining = await Promise.all(
      Array.from({ length: pages - 1 }, (_, index) => requestPage(index + 2)),
    );
    remaining.forEach((payload) =>
      customers.push(...getList<AnalyticsCustomer>(payload)),
    );
  }
  return customers;
};

export const useAnalyticsData = () => {
  const { data: session, status } = useSession();
  const [state, setState] = useState<AnalyticsState>({
    data: null,
    loading: false,
    error: null,
  });
  const token =
    session?.access_token ||
    (session as { user?: { access_token?: string } } | null)?.user?.access_token ||
    "";

  useEffect(() => {
    if (status !== "authenticated" || !token) return;
    const backend = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");
    let active = true;

    const loadAnalytics = async () => {
      try {
        if (!backend) throw new Error("Chưa cấu hình địa chỉ máy chủ.");
        const fetchCollection = async (path: string) => {
          const response = await fetch(`${backend}/api/v1/${path}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!response.ok) {
            throw new Error(`Không thể tải dữ liệu phân tích: ${path}.`);
          }
          return response.json();
        };
        const [productPayload, customers, orderPayload] = await Promise.all([
          fetchCollection("products"),
          getUsers(backend, token),
          fetchCollection("orders"),
        ]);
        if (!active) return;
        setState({
          data: {
            products: getList<AnalyticsProduct>(productPayload),
            customers: customers.filter(
              (customer) => customer.role === "USER",
            ),
            orders: getList<AnalyticsOrder>(orderPayload),
          },
          loading: false,
          error: null,
        });
      } catch (error: unknown) {
        if (!active) return;
        setState({
          data: null,
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Không thể tải dữ liệu phân tích.",
        });
      }
    };

    void loadAnalytics();

    return () => {
      active = false;
    };
  }, [status, token]);

  const authError =
    status !== "loading" && !token
      ? "Vui lòng đăng nhập bằng tài khoản quản trị viên hoặc nhân viên để xem số liệu."
      : null;
  const loading =
    status === "loading" ||
    (status === "authenticated" && Boolean(token) && !state.data && !state.error);
  return {
    ...state,
    data: authError ? null : state.data,
    loading,
    error: authError || state.error,
  };
};

export const AnalyticsLoading = () => (
  <div className="analytics-state">
    <Spin size="large" />
    <span>Đang tải số liệu...</span>
  </div>
);

export const AnalyticsError = ({ message }: { message: string }) => (
  <Alert
    type="error"
    showIcon
    message="Không thể tải số liệu phân tích"
    description={message}
  />
);

export const formatMoney = (value: number) =>
  `${Math.round(value).toLocaleString("vi-VN")}đ`;

export const localDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const categoryName = (
  category: AnalyticsProduct["category_id"],
) => {
  if (typeof category === "string") return category || "Chưa phân loại";
  return category?.name || "Chưa phân loại";
};
