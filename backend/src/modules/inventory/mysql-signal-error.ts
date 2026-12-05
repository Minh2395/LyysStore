import { BadRequestException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

export function rethrowMysqlSignal(error: unknown): never {
  if (error instanceof QueryFailedError) {
    const driverError = error.driverError as {
      code?: unknown;
      sqlMessage?: unknown;
      message?: unknown;
    };
    if (driverError.code === 'ER_SIGNAL_EXCEPTION') {
      const message =
        typeof driverError.sqlMessage === 'string'
          ? driverError.sqlMessage
          : typeof driverError.message === 'string'
            ? driverError.message
            : 'Database validation rejected the operation';
      throw new BadRequestException(message);
    }
  }
  throw error;
}
