import { IsEnum, IsOptional } from 'class-validator';
import { OrderShippingStatus, OrderStatus } from '../../../database/entities';

export class UpdateOrderDto {
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @IsOptional()
  @IsEnum(OrderShippingStatus)
  shipping_status?: OrderShippingStatus;
}
