import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import {
  Product,
  ProductLike,
  Review,
  ReviewLike,
  User,
} from '../../database/entities';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(ReviewLike)
    private readonly reviewLikeRepository: Repository<ReviewLike>,
    @InjectRepository(ProductLike)
    private readonly productLikeRepository: Repository<ProductLike>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findForProduct(productId: string, userId?: string) {
    await this.ensureProductExists(productId);
    const reviews = await this.reviewRepository.find({
      where: { product_id: productId, is_approved: true },
      order: { createdAt: 'DESC' },
    });
    const userIds = [...new Set(reviews.map((review) => review.user_id))];
    const users = userIds.length
      ? await this.userRepository.findBy({ _id: In(userIds) })
      : [];
    const likesByReview = await this.getReviewLikeCounts(
      reviews.map((review) => review._id),
    );
    const likedReviewIds = userId && reviews.length
      ? new Set(
          (
            await this.reviewLikeRepository.find({
              where: {
                user_id: userId,
                review_id: In(reviews.map((review) => review._id)),
              },
            })
          ).map((like) => like.review_id),
        )
      : new Set<string>();
    const productLikeCount = await this.productLikeRepository.countBy({
      product_id: productId,
    });
    const likedProduct = userId
      ? await this.productLikeRepository.exist({
          where: { product_id: productId, user_id: userId },
        })
      : false;
    const userById = new Map(users.map((user) => [user._id, user]));

    return {
      reviews: reviews.map((review) => ({
        ...review,
        author: {
          _id: review.user_id,
          name: userById.get(review.user_id)?.name ?? 'Khách hàng',
        },
        likesCount: likesByReview.get(review._id) ?? 0,
        likedByMe: likedReviewIds.has(review._id),
      })),
      reviewCount: reviews.length,
      averageRating: reviews.length
        ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) /
          reviews.length
        : 0,
      likeCount: productLikeCount,
      likedByMe: likedProduct,
    };
  }

  async create(dto: CreateReviewDto, userId: string) {
    await this.ensureProductExists(dto.product_id);
    const comment = dto.comment.trim();
    if (!comment) {
      throw new BadRequestException('Nội dung đánh giá không được để trống');
    }

    const existing = await this.reviewRepository.findOneBy({
      user_id: userId,
      product_id: dto.product_id,
    });
    if (existing) {
      throw new ConflictException('Bạn đã đánh giá sản phẩm này');
    }

    const review = await this.reviewRepository.save(
      this.reviewRepository.create({
        product_id: dto.product_id,
        user_id: userId,
        rating: dto.rating,
        comment,
        is_approved: true,
      }),
    );
    const user = await this.userRepository.findOneBy({ _id: userId });

    return {
      ...review,
      author: { _id: userId, name: user?.name ?? 'Khách hàng' },
      likesCount: 0,
      likedByMe: false,
    };
  }

  async toggleProductLike(productId: string, userId: string) {
    await this.ensureProductExists(productId);
    const existing = await this.productLikeRepository.findOneBy({
      product_id: productId,
      user_id: userId,
    });

    if (existing) {
      await this.productLikeRepository.remove(existing);
    } else {
      await this.productLikeRepository.save(
        this.productLikeRepository.create({
          product_id: productId,
          user_id: userId,
        }),
      );
    }

    return {
      liked: !existing,
      likeCount: await this.productLikeRepository.countBy({
        product_id: productId,
      }),
    };
  }

  async toggleReviewLike(reviewId: string, userId: string) {
    const review = await this.reviewRepository.findOneBy({
      _id: reviewId,
      is_approved: true,
    });
    if (!review) {
      throw new NotFoundException('Không tìm thấy đánh giá');
    }

    const existing = await this.reviewLikeRepository.findOneBy({
      review_id: reviewId,
      user_id: userId,
    });
    if (existing) {
      await this.reviewLikeRepository.remove(existing);
    } else {
      await this.reviewLikeRepository.save(
        this.reviewLikeRepository.create({
          review_id: reviewId,
          user_id: userId,
        }),
      );
    }

    return {
      liked: !existing,
      likesCount: await this.reviewLikeRepository.countBy({
        review_id: reviewId,
      }),
    };
  }

  async findAll() {
    const reviews = await this.reviewRepository.find({
      order: { createdAt: 'DESC' },
    });
    const userIds = [...new Set(reviews.map((review) => review.user_id))];
    const productIds = [...new Set(reviews.map((review) => review.product_id))];
    const [users, products, likesByReview] = await Promise.all([
      userIds.length ? this.userRepository.findBy({ _id: In(userIds) }) : [],
      productIds.length
        ? this.productRepository.findBy({ _id: In(productIds) })
        : [],
      this.getReviewLikeCounts(reviews.map((review) => review._id)),
    ]);
    const userById = new Map<string, User>(
      users.map((user): [string, User] => [user._id, user]),
    );
    const productById = new Map<string, Product>(
      products.map((product): [string, Product] => [product._id, product]),
    );

    return reviews.map((review) => ({
      ...review,
      author: {
        _id: review.user_id,
        name: userById.get(review.user_id)?.name ?? 'Khách hàng',
        email: userById.get(review.user_id)?.email ?? '',
      },
      product: {
        _id: review.product_id,
        name: productById.get(review.product_id)?.name ?? 'Sản phẩm đã xóa',
      },
      likesCount: likesByReview.get(review._id) ?? 0,
    }));
  }

  async findOne(id: string) {
    const review = await this.reviewRepository.findOneBy({ _id: id });
    if (!review) {
      throw new NotFoundException('Không tìm thấy đánh giá');
    }
    return review;
  }

  async update(id: string, dto: UpdateReviewDto) {
    const review = await this.reviewRepository.findOneBy({ _id: id });
    if (!review) {
      throw new NotFoundException('Không tìm thấy đánh giá');
    }
    Object.assign(review, dto);
    return this.reviewRepository.save(review);
  }

  async remove(id: string) {
    const review = await this.reviewRepository.findOneBy({ _id: id });
    if (!review) {
      throw new NotFoundException('Không tìm thấy đánh giá');
    }
    await this.reviewLikeRepository.delete({ review_id: id });
    await this.reviewRepository.remove(review);
    return { success: true, _id: id };
  }

  private async ensureProductExists(productId: string) {
    const exists = await this.productRepository.exist({
      where: { _id: productId },
    });
    if (!exists) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }
  }

  private async getReviewLikeCounts(reviewIds: string[]) {
    if (!reviewIds.length) return new Map<string, number>();
    const rows = await this.reviewLikeRepository
      .createQueryBuilder('reviewLike')
      .select('reviewLike.review_id', 'review_id')
      .addSelect('COUNT(*)', 'count')
      .where('reviewLike.review_id IN (:...reviewIds)', { reviewIds })
      .groupBy('reviewLike.review_id')
      .getRawMany<{ review_id: string; count: string }>();
    return new Map(rows.map((row) => [row.review_id, Number(row.count)]));
  }
}
