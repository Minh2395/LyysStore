import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  OrderPaymentStatus,
  OrderShippingStatus,
  OrderStatus,
} from '../../../database/entities';

export enum OrderManagementGroup {
  ACTIVE = 'active',
  CLOSED = 'closed',
}

export class ListOrdersQueryDto {
  @IsOptional()
  @IsEnum(OrderManagementGroup)
  group?: OrderManagementGroup;

  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @IsOptional()
  @IsEnum(OrderPaymentStatus)
  payment_status?: OrderPaymentStatus;

  @IsOptional()
  @IsEnum(OrderShippingStatus)
  shipping_status?: OrderShippingStatus;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  search?: string;
}
