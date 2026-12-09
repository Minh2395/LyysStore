"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  App,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import type { TableColumnsType } from "antd";
import { useSession } from "next-auth/react";
import * as XLSX from "@e965/xlsx";
import { sendRequest } from "@/utils/api";
import "@/static/css/admin/admin.inventory.css";

const backend = process.env.NEXT_PUBLIC_BACKEND_URL;
const MINIMUM_STOCK = 5;
const LOW_STOCK_WARNING = 8;

type Movement = "in" | "out";
type Transaction = {
  _id: string;
  variant_id: string;
  sku: string;
  product_name: string;
  quantity: number;
  supplier?: string | null;
  receiver?: string | null;
  sender?: string | null;
  item_details?: string | null;
  occurred_at: string;
  current_stock: number;
  reason?: string;
  reference_code?: string;
  note?: string | null;
  metadata?: Record<string, unknown> | null;
};
type StockVariant = {
  variant_id: string;
  sku: string;
  product_name: string;
  stock: number;
};
type StockAnalytics = {
  volume: Array<{
    transaction_date: string | Date;
    total_quantity: number;
    transaction_count: number;
  }>;
  distribution: Array<{
    distribution_label: string;
    quantity: number;
    total_quantity: number;
  }>;
};
type TransactionForm = {
  variant_id: string;
  quantity: number;
  supplier?: string;
  receiver?: string;
  sender?: string;
  item_details?: string;
  occurred_at?: string;
  reason?: string;
  note?: string;
};
type ImportRecord = {
  variant_id?: string;
  sku?: string;
  quantity: number;
  cost_price?: number;
  supplier?: string;
  receiver?: string;
  sender?: string;
  item_details?: string;
  occurred_at?: string;
  reason?: string;
  note?: string;
  metadata: Record<string, unknown>;
};

const reasonOptions = [
  { value: "ADJUSTMENT", label: "Điều chỉnh" },
  { value: "ORDER", label: "Đơn hàng" },
  { value: "DAMAGED", label: "Hàng hư hỏng" },
  { value: "LOST", label: "Thất lạc" },
  { value: "RETURN_SUPPLIER", label: "Trả nhà cung cấp" },
];

function normalizeHeader(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

const headers = {
  variant_id: ["variant_id", "variant id", "mã biến thể"],
  sku: ["sku", "product sku", "mã sku", "mã sản phẩm"],
  quantity: ["quantity", "qty", "số lượng"],
  cost_price: ["cost_price", "cost price", "giá nhập", "giá vốn"],
  supplier: ["supplier", "nhà cung cấp", "đơn vị cung cấp"],
  receiver: ["receiver", "consignee", "signee", "người ký nhận", "người nhận"],
  sender: ["sender", "người gửi", "người giao"],
  item_details: [
    "item details",
    "chi tiết mặt hàng gửi",
    "chi tiết mặt hàng",
    "mặt hàng",
    "sản phẩm",
  ],
  occurred_at: [
    "timestamp",
    "occurred at",
    "date",
    "ngày",
    "thời gian",
    "ngày tháng",
  ],
  reason: ["reason", "lý do"],
  note: ["note", "ghi chú"],
} satisfies Record<string, string[]>;

const normalizedHeaders = Object.fromEntries(
  Object.entries(headers).map(([field, names]) => [
    field,
    new Set(names.map(normalizeHeader)),
  ]),
) as Record<keyof typeof headers, Set<string>>;

function readCell(row: Record<string, unknown>, field: keyof typeof headers) {
  const found = Object.entries(row).find(([key]) =>
    normalizedHeaders[field].has(normalizeHeader(key)),
  );
  return found?.[1] ?? "";
}

function cellText(value: unknown) {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "").trim();
}

function parseDate(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) {
      return new Date(
        Date.UTC(
          parsed.y,
          parsed.m - 1,
          parsed.d,
          parsed.H,
          parsed.M,
          parsed.S,
        ),
      ).toISOString();
    }
  }
  const text = cellText(value);
  if (!text) return undefined;
  const localDate = text.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (localDate) {
    const [, day, month, year, hour = "0", minute = "0", second = "0"] =
      localDate;
    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    );
    if (
      !Number.isNaN(date.getTime()) &&
      date.getDate() === Number(day) &&
      date.getMonth() === Number(month) - 1
    ) {
      return date.toISOString();
    }
    throw new Error(`Ngày giờ không hợp lệ: ${text}`);
  }
  const date = new Date(text);
  if (Number.isNaN(date.getTime()))
    throw new Error(`Ngày giờ không hợp lệ: ${text}`);
  return date.toISOString();
}

function parseQuantity(value: unknown) {
  const text = cellText(value);
  const quantity = Number(text);
  const fallback = Number(text.replace(/[^\d-]/g, ""));
  const parsed = Number.isFinite(quantity) ? quantity : fallback;
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed;
}

function parseCostPrice(value: unknown) {
  const text = cellText(value);
  if (!text) return undefined;
  const normalized = /^\d{1,3}([.,]\d{3})+$/.test(text)
    ? text.replace(/[.,]/g, "")
    : text.replace(/\./g, "").replace(",", ".");
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return parsed;
}

function parseReason(value: unknown) {
  const reason = normalizeHeader(cellText(value));
  if (!reason) return undefined;
  const aliases: Record<string, string> = {
    order: "ORDER",
    damaged: "DAMAGED",
    hanghong: "DAMAGED",
    hanghuhong: "DAMAGED",
    huhong: "DAMAGED",
    hưhong: "DAMAGED",
    lost: "LOST",
    thatlac: "LOST",
    returnsupplier: "RETURN_SUPPLIER",
    tranhacungcap: "RETURN_SUPPLIER",
    trasupplier: "RETURN_SUPPLIER",
    adjustment: "ADJUSTMENT",
    dieuchinh: "ADJUSTMENT",
  };
  return aliases[reason];
}

function parseImportRows(
  rows: Record<string, unknown>[],
  movement: Movement,
): ImportRecord[] {
  const parsed: ImportRecord[] = [];
  const errors: string[] = [];
  rows.forEach((row, index) => {
    const variantId = cellText(readCell(row, "variant_id"));
    const sku = cellText(readCell(row, "sku"));
    const quantity = parseQuantity(readCell(row, "quantity"));
    const rawReason = readCell(row, "reason");
    const reason = movement === "out" ? parseReason(rawReason) : undefined;
    if (!variantId && !sku)
      errors.push(`Dòng ${index + 2}: thiếu mã biến thể hoặc SKU.`);
    if (quantity === null)
      errors.push(`Dòng ${index + 2}: số lượng phải là số nguyên dương.`);
    if (movement === "out" && cellText(rawReason) && !reason) {
      errors.push(`Dòng ${index + 2}: lý do xuất kho không được hỗ trợ.`);
    }

    try {
      const occurredAt = parseDate(readCell(row, "occurred_at"));
      if (quantity !== null && (variantId || sku)) {
        parsed.push({
          ...(variantId ? { variant_id: variantId } : { sku }),
          quantity,
          ...(parseCostPrice(readCell(row, "cost_price")) !== undefined
            ? { cost_price: parseCostPrice(readCell(row, "cost_price")) }
            : {}),
          supplier: cellText(readCell(row, "supplier")) || undefined,
          receiver: cellText(readCell(row, "receiver")) || undefined,
          sender: cellText(readCell(row, "sender")) || undefined,
          item_details: cellText(readCell(row, "item_details")) || undefined,
          occurred_at: occurredAt,
          ...(reason ? { reason } : {}),
          note: cellText(readCell(row, "note")) || undefined,
          metadata: row,
        });
      }
    } catch (error) {
      errors.push(
        `Dòng ${index + 2}: ${error instanceof Error ? error.message : "Ngày giờ không hợp lệ."}`,
      );
    }
  });
  if (errors.length) throw new Error(errors.join("\n"));
  if (!parsed.length) throw new Error("Tệp không có giao dịch hợp lệ.");
  return parsed;
}

function getTransactionDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function Charts({ analytics }: { analytics: StockAnalytics }) {
  const volume = analytics.volume.map((day) => {
    const date = new Date(day.transaction_date);
    return {
      key: date.toISOString(),
      label: date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
      }),
      total: Number(day.total_quantity),
    };
  });
  const suppliers = analytics.distribution.map(
    (entry) => [entry.distribution_label, Number(entry.quantity)] as const,
  );
  const maximum = Math.max(...volume.map((day) => day.total), 1);
  const total = Number(analytics.distribution[0]?.total_quantity ?? 0);
  const colors = [
    "#087e8b",
    "#e7a94b",
    "#5661a8",
    "#56a47a",
    "#c86c6c",
    "#8b6eb1",
  ];
  let accumulated = 0;
  const gradient = suppliers
    .map(([, quantity], index) => {
      const start = accumulated;
      accumulated += total ? (quantity / total) * 100 : 0;
      return `${colors[index % colors.length]} ${start}% ${accumulated}%`;
    })
    .join(", ");

  return (
    <div className="stock-charts">
      <section className="stock-chart-card">
        <h2>Khối lượng theo thời gian</h2>
        <p>Số lượng giao dịch trong 7 ngày gần nhất</p>
        <div className="stock-bar-chart">
          {volume.map((day) => (
            <div className="stock-bar-chart__item" key={day.key}>
              <span>{day.total}</span>
              <div className="stock-bar-chart__track">
                <i
                  style={{
                    height: `${Math.max((day.total / maximum) * 100, day.total ? 8 : 0)}%`,
                  }}
                />
              </div>
              <small>{day.label}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="stock-chart-card stock-distribution">
        <h2>Phân bổ theo nhà cung cấp / mặt hàng</h2>
        <p>Tổng số lượng theo nhà cung cấp hoặc tên sản phẩm</p>
        <div className="stock-distribution__body">
          <div
            className="stock-donut"
            style={{
              background: total ? `conic-gradient(${gradient})` : "#e9edf0",
            }}
            role="img"
            aria-label="Biểu đồ phân bổ giao dịch theo nhà cung cấp hoặc mặt hàng"
          >
            <div>
              <strong>{total}</strong>
              <span>Sản phẩm</span>
            </div>
          </div>
          <ul className="stock-legend">
            {suppliers.map(([label, quantity], index) => (
              <li key={label}>
                <i style={{ background: colors[index % colors.length] }} />
                <span title={label}>{label}</span>
                <strong>{quantity}</strong>
              </li>
            ))}
            {!suppliers.length && <li>Chưa có dữ liệu giao dịch</li>}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default function StockTransactions({
  movement,
}: {
  movement: Movement;
}) {
  const { data: session } = useSession();
  const { message } = App.useApp();
  const [form] = Form.useForm<TransactionForm>();
  const fileRef = useRef<HTMLInputElement>(null);
  const [records, setRecords] = useState<Transaction[]>([]);
  const [variants, setVariants] = useState<StockVariant[]>([]);
  const [analytics, setAnalytics] = useState<StockAnalytics>({
    volume: [],
    distribution: [],
  });
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const token = session?.access_token;
  const isStockIn = movement === "in";
  const endpoint = `${backend}/api/v1/stock-${movement}`;
  const title = isStockIn ? "Nhập kho" : "Xuất kho";

  const load = useCallback(async () => {
    if (!token) return;
    if (!backend) {
      setLoadError("Thiếu cấu hình NEXT_PUBLIC_BACKEND_URL.");
      return;
    }
    setLoading(true);
    const responses = await Promise.allSettled([
      sendRequest<{ data: Transaction[] }>({
        url: endpoint,
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }),
      sendRequest<{ data: StockVariant[] }>({
        url: `${endpoint}/variants`,
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }),
      sendRequest<{ data: StockAnalytics }>({
        url: `${endpoint}/analytics`,
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    const failures: string[] = [];
    const reportFailure = (label: string, error: unknown) => {
      const detail =
        error instanceof Error ? error.message : "Yêu cầu thất bại.";
      failures.push(`${label}: ${detail}`);
    };

    const [transactions, variantResult, analyticsResult] = responses;
    if (transactions.status === "fulfilled") {
      if (Array.isArray(transactions.value.data)) {
        setRecords(transactions.value.data);
      } else {
        reportFailure("Giao dịch", new Error("Dữ liệu trả về không hợp lệ."));
      }
    } else {
      reportFailure("Giao dịch", transactions.reason);
    }

    if (variantResult.status === "fulfilled") {
      if (Array.isArray(variantResult.value.data)) {
        setVariants(variantResult.value.data);
      } else {
        reportFailure("Tồn kho", new Error("Dữ liệu trả về không hợp lệ."));
      }
    } else {
      reportFailure("Tồn kho", variantResult.reason);
    }

    if (analyticsResult.status === "fulfilled") {
      const data = analyticsResult.value.data;
      if (
        data &&
        Array.isArray(data.volume) &&
        Array.isArray(data.distribution)
      ) {
        setAnalytics(data);
      } else {
        reportFailure("Biểu đồ", new Error("Dữ liệu trả về không hợp lệ."));
      }
    } else {
      reportFailure("Biểu đồ", analyticsResult.reason);
    }

    const errorMessage = failures.length ? failures.join(" · ") : null;
    setLoadError(errorMessage);
    if (errorMessage) {
      message.error(
        `Không thể tải đầy đủ ${title.toLowerCase()}: ${errorMessage}`,
      );
    }
    setLoading(false);
  }, [endpoint, message, title, token]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("vi");
    return records.filter((record) => {
      const matchesSearch =
        !normalizedSearch ||
        [
          record.product_name,
          record.sku,
          record.supplier,
          record.receiver,
          record.sender,
          record.item_details,
          record.reference_code,
          record.note,
          JSON.stringify(record.metadata ?? {}),
        ].some((value) =>
          value?.toLocaleLowerCase("vi").includes(normalizedSearch),
        );
      const matchesDate =
        !dateFilter || dateKey(new Date(record.occurred_at)) === dateFilter;
      return matchesSearch && matchesDate;
    });
  }, [dateFilter, records, search]);

  const columns: TableColumnsType<Transaction> = [
    {
      title: "Thời gian",
      dataIndex: "occurred_at",
      render: (value: string) => getTransactionDate(value),
      sorter: (a, b) =>
        new Date(a.occurred_at).getTime() - new Date(b.occurred_at).getTime(),
      defaultSortOrder: "descend",
    },
    {
      title: "Mặt hàng / SKU",
      render: (_, record) => (
        <>
          {record.product_name}
          <br />
          <Typography.Text type="secondary">{record.sku}</Typography.Text>
        </>
      ),
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      sorter: (a, b) => a.quantity - b.quantity,
    },
    {
      title: "Nhà cung cấp",
      dataIndex: "supplier",
      render: (value?: string) => value || "—",
    },
    {
      title: "Người ký nhận",
      dataIndex: "receiver",
      render: (value?: string) => value || "—",
    },
    {
      title: "Người gửi",
      dataIndex: "sender",
      render: (value?: string) => value || "—",
    },
    {
      title: "Chi tiết mặt hàng",
      dataIndex: "item_details",
      render: (value?: string) => value || "—",
    },
    {
      title: "Tồn hiện tại",
      dataIndex: "current_stock",
      render: (stock: number) => (
        <Space>
          <span>{stock}</span>
          {stock <= LOW_STOCK_WARNING && (
            <Tag color={stock < MINIMUM_STOCK ? "red" : "orange"}>
              {stock < MINIMUM_STOCK ? "Dưới mức tối thiểu" : "Sắp hết hàng"}
            </Tag>
          )}
        </Space>
      ),
      sorter: (a, b) => a.current_stock - b.current_stock,
    },
    {
      title: "Thông tin thêm",
      render: (_, record) => {
        const detail = [
          record.reference_code ? `Mã phiếu: ${record.reference_code}` : "",
          record.reason ? `Lý do: ${record.reason}` : "",
          record.note ?? "",
          record.metadata ? JSON.stringify(record.metadata) : "",
        ]
          .filter(Boolean)
          .join(" · ");
        return detail || "—";
      },
    },
  ];

  const saveManual = async (values: TransactionForm) => {
    if (!token) return;
    setLoading(true);
    try {
      const body = {
        ...values,
        occurred_at: values.occurred_at
          ? new Date(values.occurred_at).toISOString()
          : undefined,
      };
      await sendRequest({
        url: endpoint,
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      setModalOpen(false);
      form.resetFields();
      message.success(`Đã tạo phiếu ${title.toLowerCase()}.`);
      await load();
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : `Không thể tạo phiếu ${title.toLowerCase()}.`,
      );
    } finally {
      setLoading(false);
    }
  };

  const importFile = async (file?: File) => {
    if (!file || !token) return;
    setLoading(true);
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { cellDates: true });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!firstSheet) throw new Error("Tệp không có trang tính dữ liệu.");
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        firstSheet,
        {
          defval: "",
          raw: true,
        },
      );
      const parsed = parseImportRows(rows, movement);
      await sendRequest({
        url: `${endpoint}/import`,
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: { records: parsed },
      });
      message.success(
        `Đã nhập ${parsed.length} giao dịch ${title.toLowerCase()}.`,
      );
      await load();
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : `Không thể nhập tệp ${title.toLowerCase()}.`,
        8,
      );
    } finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <section className="stock-management">
      <header className="stock-management__header">
        <div>
          <h1>{title}</h1>
          <p>Quản lý giao dịch, theo dõi tồn kho và nhập dữ liệu từ Excel.</p>
        </div>
        <Space wrap>
          <input
            ref={fileRef}
            className="stock-file-input"
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(event) => void importFile(event.target.files?.[0])}
          />
          <Button loading={loading} onClick={() => fileRef.current?.click()}>
            Thêm file Excel
          </Button>
          <Button type="primary" onClick={() => setModalOpen(true)}>
            Tạo phiếu {title.toLowerCase()}
          </Button>
        </Space>
      </header>

      {!isStockIn && (
        <Alert
          className="stock-minimum-alert"
          type="warning"
          showIcon
          message={`Tồn kho sau khi xuất không được thấp hơn ${MINIMUM_STOCK} sản phẩm cho mỗi biến thể.`}
        />
      )}

      {loadError && (
        <Alert
          className="stock-load-error"
          type="error"
          showIcon
          message="Một số dữ liệu chưa tải được"
          description={loadError}
          closable
          onClose={() => setLoadError(null)}
        />
      )}

      <Charts analytics={analytics} />

      <div className="stock-table-toolbar">
        <Input.Search
          allowClear
          placeholder="Tìm mặt hàng, SKU, nhà cung cấp, người gửi..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          style={{ maxWidth: 420 }}
        />
        <DatePicker
          placeholder="Lọc theo ngày"
          onChange={(date) =>
            setDateFilter(date ? date.format("YYYY-MM-DD") : null)
          }
        />
        <Typography.Text type="secondary">
          {filteredRecords.length} / {records.length} giao dịch
        </Typography.Text>
      </div>
      <Table<Transaction>
        rowKey="_id"
        columns={columns}
        dataSource={filteredRecords}
        loading={loading}
        scroll={{ x: 1200 }}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        locale={{ emptyText: "Chưa có giao dịch kho." }}
      />

      <Modal
        title={`Tạo phiếu ${title.toLowerCase()}`}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={saveManual}>
          <Form.Item
            name="variant_id"
            label="Mặt hàng / biến thể"
            rules={[{ required: true, message: "Vui lòng chọn mặt hàng." }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Chọn SKU"
              options={variants.map((variant) => ({
                value: variant.variant_id,
                label: `${variant.product_name} · ${variant.sku} · Tồn: ${variant.stock}`,
                disabled: !isStockIn && variant.stock <= MINIMUM_STOCK,
              }))}
              optionRender={(option) => {
                const selected = variants.find(
                  (variant) => variant.variant_id === String(option.value),
                );
                return (
                  <Space>
                    <span>{option.label}</span>
                    {selected && selected.stock <= LOW_STOCK_WARNING && (
                      <Tag
                        color={
                          selected.stock < MINIMUM_STOCK ? "red" : "orange"
                        }
                      >
                        Tồn thấp
                      </Tag>
                    )}
                  </Space>
                );
              }}
            />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="Số lượng"
            dependencies={["variant_id"]}
            rules={[
              { required: true, message: "Vui lòng nhập số lượng." },
              {
                validator: async (_, quantity: number | undefined) => {
                  if (isStockIn || !quantity) return;
                  const selected = variants.find(
                    (variant) =>
                      variant.variant_id === form.getFieldValue("variant_id"),
                  );
                  if (selected && selected.stock - quantity < MINIMUM_STOCK) {
                    throw new Error(
                      `${selected.product_name} (${selected.sku}) phải còn ít nhất ${MINIMUM_STOCK} sản phẩm.`,
                    );
                  }
                },
              },
            ]}
          >
            <InputNumber min={1} precision={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="supplier" label="Nhà cung cấp">
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="receiver" label="Người ký nhận">
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="sender" label="Người gửi">
            <Input maxLength={255} />
          </Form.Item>
          <Form.Item name="item_details" label="Chi tiết mặt hàng gửi">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="occurred_at" label="Thời gian giao dịch">
            <Input type="datetime-local" />
          </Form.Item>
          {!isStockIn && (
            <Form.Item
              name="reason"
              label="Lý do xuất kho"
              initialValue="ADJUSTMENT"
            >
              <Select options={reasonOptions} />
            </Form.Item>
          )}
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
