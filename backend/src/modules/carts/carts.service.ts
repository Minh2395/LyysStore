import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { EntityManager, In, Repository } from 'typeorm';

import {
  Cart,
  CartItem,
  CartStatus,
  EntityType,
  Product,
  Upload,
} from '../../database/entities';
import { AddCartDto } from './dto/add-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart.dto';
import { RemoveCartItemsDto } from './dto/remove-cart.dto';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Upload)
    private uploadRepository: Repository<Upload>,
  ) {}

  async addToCart(userId: string, dto: AddCartDto) {
    const product = await this.productRepository.findOneBy({
      _id: dto.product_id,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const cart = await this.cartRepository.manager.transaction(
      async (manager) => {
        const cartRepository = manager.getRepository(Cart);
        const currentCart = await this.getOrCreateCart(manager, userId);
        const items = currentCart.items ?? [];
        const existingItem = items.find(
          (item) => item.product_id === dto.product_id,
        );

        if (existingItem) {
          existingItem.quantity += dto.quantity;
        } else {
          items.push({
            product_id: product._id,
            quantity: dto.quantity,
            price: product.base_price,
          });
        }

        currentCart.items = items;
        this.recalculateTotals(currentCart);
        return cartRepository.save(currentCart);
      },
    );

    return this.populateProducts(cart);
  }

  async getCart(userId: string) {
    const cart = await this.cartRepository.findOneBy({
      user_id: userId,
      status: CartStatus.ACTIVE,
    });

    return cart ? this.populateProducts(cart) : null;
  }

  async updateQuantity(
    userId: string,
    productId: string,
    dto: UpdateCartItemDto,
  ) {
    const cart = await this.cartRepository.manager.transaction(
      async (manager) => {
        const currentCart = await this.findActiveCartForUpdate(manager, userId);
        const item = (currentCart.items ?? []).find(
          (entry) => entry.product_id === productId,
        );

        if (!item) {
          throw new NotFoundException('Item not found');
        }

        item.quantity = dto.quantity;
        this.recalculateTotals(currentCart);
        return manager.getRepository(Cart).save(currentCart);
      },
    );

    return this.populateProducts(cart);
  }

  async removeItem(userId: string, productId: string) {
    const cart = await this.cartRepository.manager.transaction(
      async (manager) => {
        const currentCart = await this.findActiveCartForUpdate(manager, userId);
        currentCart.items = (currentCart.items ?? []).filter(
          (item) => item.product_id !== productId,
        );
        this.recalculateTotals(currentCart);
        return manager.getRepository(Cart).save(currentCart);
      },
    );

    return this.populateProducts(cart);
  }

  async removeMany(userId: string, dto: RemoveCartItemsDto) {
    const cart = await this.cartRepository.manager.transaction(
      async (manager) => {
        const currentCart = await this.findActiveCartForUpdate(manager, userId);
        currentCart.items = (currentCart.items ?? []).filter(
          (item) => !dto.productIds.includes(item.product_id),
        );
        this.recalculateTotals(currentCart);
        return manager.getRepository(Cart).save(currentCart);
      },
    );

    return this.populateProducts(cart);
  }

  private async getOrCreateCart(
    manager: EntityManager,
    userId: string,
  ): Promise<Cart> {
    const cartRepository = manager.getRepository(Cart);

    await cartRepository
      .createQueryBuilder()
      .insert()
      .into(Cart)
      .values({
        _id: randomBytes(12).toString('hex'),
        user_id: userId,
        items: [],
        total_price: 0,
        total_quantity: 0,
        status: CartStatus.ACTIVE,
      })
      .orIgnore()
      .execute();

    const cart = await cartRepository.findOne({
      where: { user_id: userId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!cart) {
      throw new InternalServerErrorException(
        'Unable to create or retrieve the user cart',
      );
    }

    if (cart.status !== CartStatus.ACTIVE) {
      // The unique user_id index requires reusing the checked-out cart row.
      cart.status = CartStatus.ACTIVE;
      cart.items = [];
      cart.total_price = 0;
      cart.total_quantity = 0;
    }

    return cart;
  }

  private async findActiveCartForUpdate(
    manager: EntityManager,
    userId: string,
  ): Promise<Cart> {
    const cart = await manager.getRepository(Cart).findOne({
      where: { user_id: userId, status: CartStatus.ACTIVE },
      lock: { mode: 'pessimistic_write' },
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }
    return cart;
  }

  private recalculateTotals(cart: Cart) {
    cart.total_quantity = cart.items.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    cart.total_price = cart.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0,
    );
  }

  private async populateProducts(cart: Cart) {
    const productIds = [...new Set(cart.items.map((item) => item.product_id))];
    const products = productIds.length
      ? await this.productRepository.findBy({ _id: In(productIds) })
      : [];
    const uploads = productIds.length
      ? await this.uploadRepository.find({
          where: {
            entity_type: EntityType.PRODUCT,
            entity_id: In(productIds),
          },
        })
      : [];
    const imageMap = new Map<string, string>();
    uploads.forEach((upload) => {
      if (!imageMap.has(upload.entity_id)) {
        imageMap.set(upload.entity_id, upload.url);
      }
    });
    const productMap = new Map(
      products.map((product) => [
        product._id,
        {
          _id: product._id,
          name: product.name,
          base_price: product.base_price,
          slug: product.slug,
          image: imageMap.get(product._id),
        },
      ]),
    );

    return {
      ...cart,
      items: cart.items.map((item: CartItem) => ({
        ...item,
        product_id: productMap.get(item.product_id) ?? null,
      })),
    };
  }
}
