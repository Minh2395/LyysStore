import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { EntityType, Product, Upload, Wishlist } from '../../database/entities';

@Injectable()
export class WishlistService {
  constructor(
    @InjectRepository(Wishlist)
    private readonly wishlistRepository: Repository<Wishlist>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Upload)
    private readonly uploadRepository: Repository<Upload>,
  ) {}

  async findAll(userId: string) {
    const entries = await this.wishlistRepository.find({
      where: { user_id: userId },
      order: { createdAt: 'DESC' },
    });
    const productIds = [...new Set(entries.map((entry) => entry.product_id))];
    if (!productIds.length) return [];

    const [products, uploads] = await Promise.all([
      this.productRepository.findBy({ _id: In(productIds) }),
      this.uploadRepository.find({
        where: {
          entity_type: EntityType.PRODUCT,
          entity_id: In(productIds),
        },
      }),
    ]);
    const productMap = new Map(
      products.map((product) => [
        product._id,
        {
          _id: product._id,
          name: product.name,
          slug: product.slug,
          base_price: product.base_price,
          status: product.status,
          image: uploads.find((upload) => upload.entity_id === product._id)?.url,
        },
      ]),
    );

    return entries
      .map((entry) => ({
        ...entry,
        product: productMap.get(entry.product_id) ?? null,
      }))
      .filter((entry) => entry.product !== null);
  }

  async add(userId: string, productId: string) {
    const product = await this.productRepository.findOneBy({
      _id: productId,
    });
    if (!product) throw new NotFoundException('Product not found');

    const existing = await this.wishlistRepository.findOneBy({
      user_id: userId,
      product_id: productId,
    });
    if (existing) return existing;

    return this.wishlistRepository.save(
      this.wishlistRepository.create({
        user_id: userId,
        product_id: productId,
      }),
    );
  }

  async remove(userId: string, productId: string) {
    await this.wishlistRepository.delete({
      user_id: userId,
      product_id: productId,
    });
    return { product_id: productId, removed: true };
  }
}
