import {
  IsDateString,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { StockOutReason } from '../../../database/entities';

export class CreateStockOutDto {
  @IsOptional()
  @IsString()
  @MaxLength(24)
  variant_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  sku?: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsOptional()
  @IsEnum(StockOutReason)
  reason?: StockOutReason;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  reference_order_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  supplier?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  receiver?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  sender?: string;

  @IsOptional()
  @IsString()
  item_details?: string;

  @IsOptional()
  @IsDateString()
  occurred_at?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  note?: string;
}
