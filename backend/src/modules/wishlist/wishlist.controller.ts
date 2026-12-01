import {
  Controller,
  Get,
  Post,
  Body,
  Req,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { JwtAuthGuard } from '../../auth/passport/jwt-auth.guard';

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateWishlistDto) {
    return this.wishlistService.add(req.user._id, dto.product_id);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.wishlistService.findAll(req.user._id);
  }

  @Delete(':productId')
  remove(@Req() req: any, @Param('productId') productId: string) {
    return this.wishlistService.remove(req.user._id, productId);
  }
}
