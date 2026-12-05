import { Module } from '@nestjs/common';
import { PagesService } from './pages.service';
import { PagesController } from './pages.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Page, PageImagePlacement, PageRoute } from '../../database/entities';

@Module({
  imports: [TypeOrmModule.forFeature([Page, PageRoute, PageImagePlacement])],
  controllers: [PagesController],
  providers: [PagesService],
})
export class PagesModule {}
