import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository, SelectQueryBuilder } from 'typeorm';
import {
  Invoice,
  Order,
  OrderPaymentStatus,
  Payment,
  PaymentStatus,
  User,
} from '../../database/entities';

type InvoiceDetails = Omit<Invoice, 'assignId'> & {
  order?: Omit<Order, 'assignId'> & {
    payment?: Payment;
    customer?: Pick<User, '_id' | 'name' | 'email'>;
  };
};

@Injectable()
export class InvoicesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
  ) {}

  async findAll(filters: {
    paymentStatus?: string;
    paymentMethod?: string;
  } = {}): Promise<InvoiceDetails[]> {
    const query = this.createDetailsQuery();
    if (filters.paymentStatus) {
      query.andWhere('payment.status = :paymentStatus', {
        paymentStatus: filters.paymentStatus,
      });
    }
    if (filters.paymentMethod) {
      query.andWhere('payment.method = :paymentMethod', {
        paymentMethod: filters.paymentMethod,
      });
    }
    const invoices = await query
      .orderBy('invoice.issued_at', 'DESC')
      .getMany();
    return this.attachCustomers(invoices);
  }

  async findOne(id: string): Promise<InvoiceDetails> {
    const invoice = await this.createDetailsQuery()
      .andWhere('invoice._id = :id', { id })
      .getOne();
    if (!invoice) throw new NotFoundException('Invoice not found');
    return (await this.attachCustomers([invoice]))[0];
  }

  async updatePaymentStatus(id: string, status: PaymentStatus) {
    await this.dataSource.transaction(async (manager) => {
      const invoice = await manager.getRepository(Invoice).findOneBy({
        _id: id,
      });
      if (!invoice) throw new NotFoundException('Invoice not found');

      const paymentRepository = manager.getRepository(Payment);
      const payment = await paymentRepository.findOneBy({
        order_id: invoice.order_id,
      });
      if (!payment) throw new NotFoundException('Invoice payment not found');
      payment.status = status;
      payment.paid_at = status === PaymentStatus.SUCCESS ? new Date() : null;
      await paymentRepository.save(payment);

      const orderRepository = manager.getRepository(Order);
      const order = await orderRepository.findOneBy({
        _id: invoice.order_id,
      });
      if (!order) throw new NotFoundException('Invoice order not found');
      order.payment_status =
        status === PaymentStatus.SUCCESS
          ? OrderPaymentStatus.PAID
          : status === PaymentStatus.REFUNDED
            ? OrderPaymentStatus.REFUNDED
            : OrderPaymentStatus.UNPAID;
      await orderRepository.save(order);
    });

    return this.findOne(id);
  }

  private createDetailsQuery(): SelectQueryBuilder<InvoiceDetails> {
    return (this.invoiceRepository
      .createQueryBuilder('invoice')
      .select([
        'invoice._id',
        'invoice.invoice_number',
        'invoice.order_id',
        'invoice.tax',
        'invoice.subtotal',
        'invoice.total',
        'invoice.issued_at',
        'order._id',
        'order.order_code',
        'order.user_id',
        'order.items',
        'order.subtotal',
        'order.discount',
        'order.shipping_fee',
        'order.total',
        'order.status',
        'order.payment_status',
        'order.shipping_status',
        'order.address_snapshot',
        'payment._id',
        'payment.method',
        'payment.amount',
        'payment.status',
      ])
      .leftJoinAndMapOne(
        'invoice.order',
        Order,
        'order',
        'order._id = invoice.order_id',
      )
      .leftJoinAndMapOne(
        'order.payment',
        Payment,
        'payment',
        'payment.order_id = order._id',
      ) as SelectQueryBuilder<InvoiceDetails>);
  }

  private async attachCustomers(
    invoices: InvoiceDetails[],
  ): Promise<InvoiceDetails[]> {
    const userIds = [
      ...new Set(
        invoices
          .map((invoice) => invoice.order?.user_id)
          .filter((userId): userId is string => Boolean(userId)),
      ),
    ];
    if (!userIds.length) return invoices;

    const customers = await this.dataSource
      .getRepository(User)
      .createQueryBuilder('customer')
      .select([
        'customer._id',
        'customer.name',
        'customer.email',
      ])
      .where({ _id: In(userIds) })
      .getMany();
    const customerMap = new Map(
      customers.map((customer) => [
        customer._id,
        { _id: customer._id, name: customer.name, email: customer.email },
      ]),
    );

    return invoices.map((invoice) => ({
      ...invoice,
      order: invoice.order
        ? {
            ...invoice.order,
            customer: customerMap.get(invoice.order.user_id),
          }
        : undefined,
    }));
  }
}
