import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UploadsService } from './uploads.service';
import { UploadsController } from './uploads.controller';

import { PageImagePlacement, PageRoute, Upload } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Upload, PageRoute, PageImagePlacement])],
  controllers: [UploadsController],
  providers: [UploadsService],
  exports: [UploadsService],
})
export class UploadsModule {}
