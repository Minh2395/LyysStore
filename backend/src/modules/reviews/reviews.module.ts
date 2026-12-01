import { Module } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { ReviewsController } from './reviews.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product, ProductLike, Review, ReviewLike, User } from '../../database/entities';
import { OptionalJwtAuthGuard } from './optional-jwt-auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([Review, ReviewLike, ProductLike, Product, User]),
  ],
  controllers: [ReviewsController],
  providers: [ReviewsService, OptionalJwtAuthGuard],
})
export class ReviewsModule {}
