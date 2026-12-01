import { Module } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { WishlistController } from './wishlist.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product, Upload, Wishlist } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Wishlist, Product, Upload])],
  controllers: [WishlistController],
  providers: [WishlistService],
})
export class WishlistModule {}
