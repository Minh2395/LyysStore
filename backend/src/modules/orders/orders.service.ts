import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { randomUUID } from 'crypto';
import {
  AddressSnapshot,
  Cart,
  CartStatus,
  Coupon,
  CouponType,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  PaymentStatus,
  Product,
} from '../../database/entities';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CheckoutOrderDto } from './dto/checkout-order.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly dataSource: DataSource) {}

  async checkout(dto: CheckoutOrderDto, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      const cartRepo = manager.getRepository(Cart);
      const productRepo = manager.getRepository(Product);
      const couponRepo = manager.getRepository(Coupon);
      const orderRepo = manager.getRepository(Order);
      const paymentRepo = manager.getRepository(Payment);
      const cart = await cartRepo.findOne({
        where: { user_id: userId, status: CartStatus.ACTIVE },
        lock: { mode: 'pessimistic_write' },
      });
      if (!cart?.items.length) throw new BadRequestException('Your cart is empty');

      const products = await productRepo.findBy({
        _id: In(cart.items.map((item) => item.product_id)),
      });
      const productMap = new Map(products.map((product) => [product._id, product]));
      const orderItems: OrderItem[] = cart.items.map((item) => {
        const product = productMap.get(item.product_id);
        if (!product) throw new NotFoundException('A cart product no longer exists');
        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
          throw new BadRequestException('Cart quantities must be positive integers');
        }
        if (!Number.isFinite(product.base_price) || product.base_price < 0) {
          throw new BadRequestException('Product price must be non-negative');
        }
        return {
          variant_id: product._id,
          product_name: product.name,
          sku: product.id || product._id,
          attributes: {},
          quantity: item.quantity,
          unit_price: product.base_price,
          total_price: product.base_price * item.quantity,
        };
      });
      const subtotal = orderItems.reduce((sum, item) => sum + item.total_price, 0);
      if (!Number.isFinite(subtotal)) {
        throw new BadRequestException('Order subtotal is outside the supported range');
      }
      let discount = 0;
      let coupon: Coupon | null = null;
      if (dto.coupon_code?.trim()) {
        coupon = await couponRepo.findOne({
          where: { code: dto.coupon_code.trim().toUpperCase(), is_active: true },
          lock: { mode: 'pessimistic_write' },
        });
        if (!coupon) throw new BadRequestException('Coupon is invalid or inactive');
        const now = Date.now();
        if (now < new Date(coupon.start_date).getTime() || now > new Date(coupon.end_date).getTime()) {
          throw new BadRequestException('Coupon is not valid at this time');
        }
        if (subtotal < coupon.min_order_value) {
          throw new BadRequestException('Order does not meet the coupon minimum');
        }
        const totalUses = await orderRepo.count({ where: { coupon_id: coupon._id } });
        if (coupon.usage_limit > 0 && Math.max(coupon.used_count, totalUses) >= coupon.usage_limit) {
          throw new BadRequestException('Coupon usage limit has been reached');
        }
        if (coupon.per_user_limit > 0) {
          const userUses = await orderRepo.count({
            where: { user_id: userId, coupon_id: coupon._id },
          });
          if (userUses >= coupon.per_user_limit) {
            throw new BadRequestException('You have reached this coupon usage limit');
          }
        }
        const raw =
          coupon.type === CouponType.PERCENTAGE
            ? (subtotal * coupon.value) / 100
            : coupon.value;
        discount = Math.max(
          0,
          Math.min(subtotal, coupon.max_discount > 0 ? Math.min(raw, coupon.max_discount) : raw),
        );
      }

      const shippingFee = 30000;
      const addressSnapshot: AddressSnapshot = {
        receiver_name: dto.receiver_name.trim(),
        phone: dto.phone.trim(),
        province: dto.province.trim(),
        district: dto.district.trim(),
        ward: dto.ward.trim(),
        street: dto.street.trim(),
        address_line: dto.address_line.trim(),
      };
      const order = new Order();
      order.order_code = `ORD-${randomUUID()}`;
      order.user_id = userId;
      order.coupon_id = coupon?._id ?? null;
      order.coupon_code = coupon?.code ?? null;
      order.items = orderItems;
      order.subtotal = Math.max(0, subtotal);
      order.discount = Math.max(0, discount);
      order.shipping_fee = shippingFee;
      order.total = Math.max(0, subtotal - discount + shippingFee);
      order.status = OrderStatus.PENDING;
      order.address_snapshot = addressSnapshot;
      const saved = await orderRepo.save(order);
      await paymentRepo.save(
        paymentRepo.create({
          order_id: saved._id,
          method: dto.payment_method,
          amount: saved.total,
          status: PaymentStatus.PENDING,
        }),
      );
      cart.status = CartStatus.CHECKED_OUT;
      await cartRepo.save(cart);
      if (coupon) {
        coupon.used_count += 1;
        await couponRepo.save(coupon);
      }
      return saved;
    });
  }

  create(createOrderDto: CreateOrderDto) {
    return 'This action adds a new order';
  }

  findAll() {
    return `This action returns all orders`;
  }

  findOne(id: number) {
    return `This action returns a #${id} order`;
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}
