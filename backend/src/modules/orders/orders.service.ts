import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { randomUUID } from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MailerService } from '@nestjs-modules/mailer';
import {
  AddressSnapshot,
  Cart,
  CartStatus,
  Coupon,
  CouponType,
  Invoice,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  PaymentStatus,
  Product,
  User,
} from '../../database/entities';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CheckoutOrderDto } from './dto/checkout-order.dto';
import {
  ListOrdersQueryDto,
  OrderManagementGroup,
} from './dto/list-orders-query.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly mailerService: MailerService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async checkout(dto: CheckoutOrderDto, userId: string) {
    const checkoutResult = await this.dataSource.transaction(async (manager) => {
      const cartRepo = manager.getRepository(Cart);
      const productRepo = manager.getRepository(Product);
      const couponRepo = manager.getRepository(Coupon);
      const orderRepo = manager.getRepository(Order);
      const paymentRepo = manager.getRepository(Payment);
      const invoiceRepo = manager.getRepository(Invoice);
      const cart = await cartRepo.findOne({
        where: { user_id: userId, status: CartStatus.ACTIVE },
        lock: { mode: 'pessimistic_write' },
      });
      if (!cart?.items.length) throw new BadRequestException('Your cart is empty');

      const selectedIds = dto.selected_product_ids
        ? new Set(dto.selected_product_ids)
        : new Set(cart.items.map((item) => item.product_id));
      if (selectedIds.size === 0) {
        throw new BadRequestException('Select at least one product to checkout');
      }
      const selectedCartItems = cart.items.filter((item) =>
        selectedIds.has(item.product_id),
      );
      if (selectedCartItems.length !== selectedIds.size) {
        throw new BadRequestException(
          'One or more selected products are not in your cart',
        );
      }

      const products = await productRepo.findBy({
        _id: In(selectedCartItems.map((item) => item.product_id)),
      });
      const productMap = new Map(products.map((product) => [product._id, product]));
      const orderItems: OrderItem[] = selectedCartItems.map((item) => {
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
      const payment = await paymentRepo.save(
        paymentRepo.create({
          order_id: saved._id,
          method: dto.payment_method,
          amount: saved.total,
          status: PaymentStatus.PENDING,
        }),
      );
      const invoice = await invoiceRepo.save(
        invoiceRepo.create({
          invoice_number: `INV-${randomUUID().replace(/-/g, '').slice(0, 20).toUpperCase()}`,
          order_id: saved._id,
          tax: 0,
          subtotal: saved.subtotal,
          total: saved.total,
          issued_at: new Date(),
        }),
      );
      cart.items = cart.items.filter((item) => !selectedIds.has(item.product_id));
      cart.total_quantity = cart.items.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
      cart.total_price = cart.items.reduce(
        (sum, item) => sum + item.quantity * item.price,
        0,
      );
      cart.status = cart.items.length
        ? CartStatus.ACTIVE
        : CartStatus.CHECKED_OUT;
      await cartRepo.save(cart);
      if (coupon) {
        coupon.used_count += 1;
        await couponRepo.save(coupon);
      }
      return { order: saved, invoice, payment };
    });

    await this.sendInvoiceEmail(userId, checkoutResult);
    return checkoutResult;
  }

  private async sendInvoiceEmail(
    userId: string,
    result: { order: Order; invoice: Invoice; payment: Payment },
  ) {
    try {
      const user = await this.userRepository.findOne({
        where: { _id: userId, is_deleted: false },
      });
      if (!user?.email) {
        this.logger.warn(
          `Invoice email skipped: no email address for order ${result.order.order_code}`,
        );
        return;
      }

      const itemLines = result.order.items
        .map(
          (item) =>
            `- ${item.product_name} x ${item.quantity}: ${item.total_price.toLocaleString('vi-VN')} VND`,
        )
        .join('\n');
      await this.mailerService.sendMail({
        to: user.email,
        subject: `Hóa đơn ${result.invoice.invoice_number} - Lyys Store`,
        template: 'invoice',
        context: {
          customerName: user.name,
          invoiceNumber: result.invoice.invoice_number,
          orderCode: result.order.order_code,
          paymentMethod: result.payment.method,
          paymentStatus: result.payment.status,
          items: result.order.items.map((item) => ({
            productName: item.product_name,
            quantity: item.quantity,
            totalPrice: item.total_price.toLocaleString('vi-VN'),
          })),
          subtotal: result.order.subtotal.toLocaleString('vi-VN'),
          discount: result.order.discount.toLocaleString('vi-VN'),
          shippingFee: result.order.shipping_fee.toLocaleString('vi-VN'),
          total: result.order.total.toLocaleString('vi-VN'),
          receiverName: result.order.address_snapshot.receiver_name,
          address: result.order.address_snapshot.address_line,
        },
        text: [
          `Xin chào ${user.name},`,
          '',
          'Cảm ơn bạn đã mua hàng tại Lyys Store. Thông tin hóa đơn:',
          `Mã hóa đơn: ${result.invoice.invoice_number}`,
          `Mã đơn hàng: ${result.order.order_code}`,
          `Phương thức thanh toán: ${result.payment.method}`,
          `Trạng thái thanh toán: ${result.payment.status}`,
          '',
          'Sản phẩm:',
          itemLines,
          '',
          `Tạm tính: ${result.order.subtotal.toLocaleString('vi-VN')} VND`,
          `Giảm giá: ${result.order.discount.toLocaleString('vi-VN')} VND`,
          `Phí giao hàng: ${result.order.shipping_fee.toLocaleString('vi-VN')} VND`,
          `Tổng cộng: ${result.order.total.toLocaleString('vi-VN')} VND`,
          '',
          `Người nhận: ${result.order.address_snapshot.receiver_name}`,
          `Địa chỉ: ${result.order.address_snapshot.address_line}`,
        ].join('\n'),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown email delivery error';
      this.logger.error(
        `Invoice email failed for order ${result.order.order_code}: ${message}`,
      );
    }
  }

  findAll(filters: ListOrdersQueryDto = {}) {
    const query = this.dataSource
      .getRepository(Order)
      .createQueryBuilder('orders')
      .orderBy('orders.createdAt', 'DESC');

    if (filters.group === OrderManagementGroup.ACTIVE) {
      query.andWhere('orders.status IN (:...statuses)', {
        statuses: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING],
      });
    } else if (filters.group === OrderManagementGroup.CLOSED) {
      query.andWhere('orders.status IN (:...statuses)', {
        statuses: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
      });
    }

    if (filters.status) {
      query.andWhere('orders.status = :status', { status: filters.status });
    }
    if (filters.payment_status) {
      query.andWhere('orders.payment_status = :paymentStatus', {
        paymentStatus: filters.payment_status,
      });
    }
    if (filters.shipping_status) {
      query.andWhere('orders.shipping_status = :shippingStatus', {
        shippingStatus: filters.shipping_status,
      });
    }
    if (filters.search?.trim()) {
      const search = `%${filters.search.trim()}%`;
      query.andWhere(
        '(orders.order_code LIKE :search OR orders.user_id LIKE :search)',
        { search },
      );
    }
    return query.getMany();
  }

  async findOne(id: string) {
    const order = await this.dataSource.getRepository(Order).findOneBy({ _id: id });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderDto);
    return this.dataSource.getRepository(Order).save(order);
  }

  remove(id: string) {
    return this.update(id, { status: OrderStatus.CANCELLED });
  }
}
