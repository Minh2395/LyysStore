import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { PaymentMethod } from '../../../database/entities';

export class CheckoutOrderDto {
  @IsString()
  @MaxLength(255)
  receiver_name: string;

  @IsString()
  @MaxLength(64)
  phone: string;

  @IsString()
  @MaxLength(255)
  province: string;

  @IsString()
  @MaxLength(255)
  district: string;

  @IsString()
  @MaxLength(255)
  ward: string;

  @IsString()
  @MaxLength(255)
  street: string;

  @IsString()
  @MaxLength(512)
  address_line: string;

  @IsEnum(PaymentMethod)
  payment_method: PaymentMethod;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  coupon_code?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @Matches(/^[a-f\d]{24}$/i, { each: true })
  selected_product_ids?: string[];
}
