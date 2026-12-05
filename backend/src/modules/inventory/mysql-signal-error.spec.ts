import { BadRequestException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { rethrowMysqlSignal } from './mysql-signal-error';

describe('rethrowMysqlSignal', () => {
  it('exposes MySQL validation messages as bad requests', () => {
    const message = 'Stock below 5 for Glasses (SKU-42): remaining 4.';
    const driverError = Object.assign(new Error(message), {
      code: 'ER_SIGNAL_EXCEPTION',
      sqlMessage: message,
    });
    const error = new QueryFailedError(
      'CALL sp_stock_out_batch(?, ?)',
      [],
      driverError,
    );

    expect(() => rethrowMysqlSignal(error)).toThrow(
      new BadRequestException(message),
    );
  });

  it('preserves non-validation database errors', () => {
    const error = new Error('Database unavailable');

    expect(() => rethrowMysqlSignal(error)).toThrow(error);
  });
});
