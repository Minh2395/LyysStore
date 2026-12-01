import { Module } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Invoice, Order, Payment, User } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Invoice, Order, Payment, User])],
  controllers: [InvoicesController],
  providers: [InvoicesService],
})
export class InvoicesModule {}
