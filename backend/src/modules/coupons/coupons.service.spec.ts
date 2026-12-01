import { BadRequestException } from '@nestjs/common';
import { CouponType } from '../../database/entities';
import { CouponsService } from './coupons.service';

describe('CouponsService', () => {
  const coupon = {
    _id: '0123456789abcdef01234567',
    code: 'SAVE',
    type: CouponType.FIXED_AMOUNT,
    value: 150,
    min_order_value: 0,
    max_discount: 0,
    usage_limit: 0,
    used_count: 0,
    per_user_limit: 0,
    start_date: new Date(Date.now() - 60_000),
    end_date: new Date(Date.now() + 60_000),
    is_active: true,
  };
  const couponRepository = {
    findOneBy: jest.fn().mockResolvedValue(coupon),
  };
  const orderRepository = {
    count: jest.fn().mockResolvedValue(0),
  };
  const service = new CouponsService(
    couponRepository as any,
    orderRepository as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    couponRepository.findOneBy.mockResolvedValue(coupon);
    orderRepository.count.mockResolvedValue(0);
  });

  it('caps a fixed discount at the subtotal so the total cannot be negative', async () => {
    await expect(service.validate('SAVE', 100, 'user-id')).resolves.toMatchObject({
      discount: 100,
      total: 0,
    });
  });

  it('rejects a negative subtotal', async () => {
    await expect(service.validate('SAVE', -1, 'user-id')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
