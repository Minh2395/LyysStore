"use client";

import { Card, Radio, Space, Typography } from "antd";
import { useAdminContext } from "@/library/admin.context";

export default function AdminSettingsPage() {
  const { theme, setTheme } = useAdminContext();

  return (
    <Card>
      <Typography.Title level={3}>Cài đặt</Typography.Title>
      <Typography.Paragraph>
        Tùy chỉnh giao diện quản trị trên thiết bị này.
      </Typography.Paragraph>
      <Space direction="vertical" size="middle">
        <Typography.Text strong>Giao diện</Typography.Text>
        <Radio.Group
          value={theme}
          optionType="button"
          buttonStyle="solid"
          onChange={(event) => setTheme(event.target.value)}
          options={[
            { label: "Sáng", value: "light" },
            { label: "Tối", value: "dark" },
          ]}
        />
        <Typography.Text type="secondary">
          Lựa chọn được lưu tự động trên trình duyệt này.
        </Typography.Text>
      </Space>
    </Card>
  );
}
