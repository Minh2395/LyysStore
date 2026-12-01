import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { Public, Roles } from '../../decorator/customize';
import { UserRole } from '../../database/entities';
import { RolesGuard } from '../../auth/passport/roles.guard';
import { OptionalJwtAuthGuard } from './optional-jwt-auth.guard';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('product/:productId')
  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  findForProduct(
    @Param('productId') productId: string,
    @Req() req: Request & { user?: { _id: string } },
  ) {
    return this.reviewsService.findForProduct(productId, req.user?._id);
  }

  @Post('product/:productId/like')
  toggleProductLike(
    @Param('productId') productId: string,
    @Req() req: Request & { user: { _id: string } },
  ) {
    return this.reviewsService.toggleProductLike(productId, req.user._id);
  }

  @Post()
  create(
    @Body() createReviewDto: CreateReviewDto,
    @Req() req: Request & { user: { _id: string } },
  ) {
    return this.reviewsService.create(createReviewDto, req.user._id);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAll() {
    return this.reviewsService.findAll();
  }

  @Post(':id/like')
  toggleReviewLike(
    @Param('id') id: string,
    @Req() req: Request & { user: { _id: string } },
  ) {
    return this.reviewsService.toggleReviewLike(id, req.user._id);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  update(@Param('id') id: string, @Body() updateReviewDto: UpdateReviewDto) {
    return this.reviewsService.update(id, updateReviewDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(id);
  }
}
