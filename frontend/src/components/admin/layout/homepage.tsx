"use client";

import { CrownOutlined } from "@ant-design/icons";
import { Result } from "antd";

const HomePage = () => {
  return (
    <div style={{ padding: 20 }}>
      <Result icon={<CrownOutlined />} title="Dự án được phát triển bởi @VoNgoMinh" />
    </div>
  );
};

export default HomePage;
