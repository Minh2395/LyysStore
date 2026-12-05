export interface StockVariant {
  variant_id: string;
  product_id: string;
  sku: string;
  product_name: string | null;
  category_name: string | null;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface StockTransaction {
  _id: string;
  [key: string]: unknown;
}

export interface DailyAnalytics {
  transaction_date: string | Date;
  total_quantity: number;
  transaction_count: number;
}

export interface DistributionAnalytics {
  distribution_label: string;
  quantity: number;
  total_quantity: number;
}
