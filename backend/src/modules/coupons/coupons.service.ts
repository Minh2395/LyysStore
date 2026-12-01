import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coupon, CouponType, Order } from '../../database/entities';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon) private readonly coupons: Repository<Coupon>,
    @InjectRepository(Order) private readonly orders: Repository<Order>,
  ) {}

  async create(dto: CreateCouponDto) {
    this.validateDateRange(dto.start_date, dto.end_date);
    this.validateDiscount(dto.type, dto.value);
    const code = dto.code.trim().toUpperCase();
    if (await this.coupons.findOneBy({ code })) {
      throw new ConflictException('Coupon code already exists');
    }
    return this.coupons.save(this.coupons.create({ ...dto, code }));
  }

  findAll() {
    return this.coupons.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const coupon = await this.coupons.findOneBy({ _id: id });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return coupon;
  }

  async update(id: string, dto: UpdateCouponDto) {
    const coupon = await this.findOne(id);
    const start = dto.start_date ?? coupon.start_date;
    const end = dto.end_date ?? coupon.end_date;
    this.validateDateRange(start, end);
    this.validateDiscount(dto.type ?? coupon.type, dto.value ?? coupon.value);
    if (dto.code) {
      const code = dto.code.trim().toUpperCase();
      const duplicate = await this.coupons.findOneBy({ code });
      if (duplicate && duplicate._id !== id) {
        throw new ConflictException('Coupon code already exists');
      }
      dto.code = code;
    }
    await this.coupons.update({ _id: id }, dto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const coupon = await this.findOne(id);
    await this.coupons.remove(coupon);
    return { message: 'Coupon deleted' };
  }

  async validate(code: string, subtotal: number, userId: string) {
    if (
      typeof code !== 'string' ||
      !code.trim() ||
      !Number.isFinite(subtotal) ||
      subtotal < 0
    ) {
      throw new BadRequestException('Coupon code and non-negative subtotal are required');
    }
    const coupon = await this.coupons.findOneBy({
      code: code.trim().toUpperCase(),
      is_active: true,
    });
    if (!coupon) throw new BadRequestException('Coupon is invalid or inactive');
    const now = Date.now();
    if (now < new Date(coupon.start_date).getTime() || now > new Date(coupon.end_date).getTime()) {
      throw new BadRequestException('Coupon is not valid at this time');
    }
    const totalUses = await this.orders.count({
      where: { coupon_id: coupon._id },
    });
    if (
      coupon.usage_limit > 0 &&
      Math.max(coupon.used_count, totalUses) >= coupon.usage_limit
    ) {
      throw new BadRequestException('Coupon usage limit has been reached');
    }
    if (subtotal < coupon.min_order_value) {
      throw new BadRequestException(`Minimum order value is ${coupon.min_order_value}`);
    }
    if (coupon.per_user_limit > 0) {
      const usedByUser = await this.orders.count({
        where: { user_id: userId, coupon_id: coupon._id },
      });
      if (usedByUser >= coupon.per_user_limit) {
        throw new BadRequestException('You have reached this coupon usage limit');
      }
    }
    const rawDiscount =
      coupon.type === CouponType.PERCENTAGE
        ? (subtotal * coupon.value) / 100
        : coupon.value;
    const discount = Math.min(
      subtotal,
      coupon.max_discount > 0
        ? Math.min(rawDiscount, coupon.max_discount)
        : rawDiscount,
    );
    return {
      coupon: { _id: coupon._id, code: coupon.code, type: coupon.type, value: coupon.value },
      subtotal,
      discount: Math.max(0, discount),
      total: Math.max(0, subtotal - discount),
    };
  }

  private validateDateRange(start: string | Date, end: string | Date) {
    if (new Date(start).getTime() >= new Date(end).getTime()) {
      throw new BadRequestException('Coupon end date must be after start date');
    }
  }

  private validateDiscount(type: CouponType, value: number) {
    if (
      !Number.isFinite(value) ||
      value < 0 ||
      (type === CouponType.PERCENTAGE && value > 100)
    ) {
      throw new BadRequestException(
        'Discount must be non-negative and percentage cannot exceed 100',
      );
    }
  }
}
