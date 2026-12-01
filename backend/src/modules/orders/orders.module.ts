import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart, Coupon, Order, Payment, Product } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Order, Cart, Product, Coupon, Payment])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
