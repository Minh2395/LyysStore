import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CartsController } from './carts.controller';
import { CartsService } from './carts.service';

import { Cart, Product, Upload } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Cart, Product, Upload])],
  controllers: [CartsController],
  providers: [CartsService],
})
export class CartsModule {}
