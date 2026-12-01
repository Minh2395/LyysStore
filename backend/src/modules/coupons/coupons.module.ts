import { Module } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { CouponsController } from './coupons.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coupon, Order } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Coupon, Order])],
  controllers: [CouponsController],
  providers: [CouponsService],
})
export class CouponsModule {}
