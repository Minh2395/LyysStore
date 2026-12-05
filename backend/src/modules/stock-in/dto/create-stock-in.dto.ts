import {
  IsDateString,
  IsInt,
  IsObject,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';

export class CreateStockInDto {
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
  @IsNumber()
  @Min(0)
  cost_price?: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  reference_code?: string;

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
