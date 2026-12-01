import {
  Controller,
  ForbiddenException,
  Body,
  Get,
  Patch,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { RolesGuard } from '../../auth/passport/roles.guard';
import { Roles } from '../../decorator/customize';
import { UserRole } from '../../database/entities';

@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAll(
    @Query('payment_status') paymentStatus?: string,
    @Query('payment_method') paymentMethod?: string,
  ) {
    return this.invoicesService.findAll({ paymentStatus, paymentMethod });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    const invoice = await this.invoicesService.findOne(id);
    if (
      req.user.role === UserRole.USER &&
      invoice.order?.user_id !== req.user._id
    ) {
      throw new ForbiddenException('You cannot view this invoice');
    }
    return invoice;
  }

  @Patch(':id/payment-status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  updatePaymentStatus(
    @Param('id') id: string,
    @Body() dto: UpdateInvoiceDto,
  ) {
    return this.invoicesService.updatePaymentStatus(id, dto.payment_status);
  }
}
