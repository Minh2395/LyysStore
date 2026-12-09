import { randomBytes } from 'crypto';
import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreateStockOutDto } from './dto/create-stock-out.dto';
import { rethrowMysqlSignal } from '../inventory/mysql-signal-error';
import {
  DailyAnalytics,
  DistributionAnalytics,
  StockTransaction,
  StockVariant,
} from '../inventory/stock-query.types';

@Injectable()
export class StockOutService {
  constructor(private readonly dataSource: DataSource) {}

  findVariants(): Promise<StockVariant[]> {
    return this.dataSource.query<StockVariant[]>(
      'SELECT * FROM v_inventory_variants ORDER BY createdAt DESC',
    );
  }

  async findAnalytics(): Promise<{
    volume: DailyAnalytics[];
    distribution: DistributionAnalytics[];
  }> {
    return Promise.all([
      this.dataSource.query<DailyAnalytics[]>(
        `SELECT transaction_date, total_quantity, transaction_count
           FROM v_stock_out_daily_analytics
          WHERE transaction_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
          ORDER BY transaction_date`,
      ),
      this.dataSource.query<DistributionAnalytics[]>(
        `SELECT distribution_label, quantity, total_quantity
           FROM v_stock_out_supplier_analytics
          ORDER BY quantity DESC`,
      ),
    ]).then(([volume, distribution]) => ({ volume, distribution }));
  }

  async create(
    dto: CreateStockOutDto,
    userId: string,
  ): Promise<StockTransaction> {
    const [record] = await this.createMany([dto], userId);
    if (!record) {
      throw new InternalServerErrorException(
        'The database did not return the created stock-out transaction',
      );
    }
    return record;
  }

  async createMany(
    records: CreateStockOutDto[],
    userId: string,
  ): Promise<StockTransaction[]> {
    const ids = records.map(() => randomBytes(12).toString('hex'));
    const input = records.map((record, index) => ({
      ...record,
      _id: ids[index],
    }));

    try {
      await this.dataSource.query('CALL sp_stock_out_batch(?, ?)', [
        JSON.stringify(input),
        userId,
      ]);
    } catch (error) {
      rethrowMysqlSignal(error);
    }

    return this.findByIds(ids);
  }

  findAll(): Promise<StockTransaction[]> {
    return this.dataSource.query<StockTransaction[]>(
      `SELECT * FROM v_stock_out_transactions
        ORDER BY occurred_at DESC, createdAt DESC`,
    );
  }

  async findOne(id: string): Promise<StockTransaction> {
    const [record] = await this.findByIds([id]);
    if (!record) throw new NotFoundException('Phiếu xuất kho không tồn tại');
    return record;
  }

  private findByIds(ids: string[]): Promise<StockTransaction[]> {
    return this.dataSource.query<StockTransaction[]>(
      `SELECT transaction_view.*
         FROM v_stock_out_transactions transaction_view
         JOIN JSON_TABLE(?, '$[*]' COLUMNS (
           requested_id CHAR(24) PATH '$'
         )) requested ON requested.requested_id COLLATE utf8mb4_unicode_ci =
                          transaction_view._id COLLATE utf8mb4_unicode_ci
        ORDER BY transaction_view.occurred_at DESC`,
      [JSON.stringify(ids)],
    );
  }
}
