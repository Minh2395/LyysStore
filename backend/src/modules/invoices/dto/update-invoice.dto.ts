import { IsEnum } from 'class-validator';
import { PaymentStatus } from '../../../database/entities';

export class UpdateInvoiceDto {
  @IsEnum(PaymentStatus)
  payment_status: PaymentStatus;
}
