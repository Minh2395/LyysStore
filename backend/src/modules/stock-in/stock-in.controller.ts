import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RolesGuard } from '../../auth/passport/roles.guard';
import { UserRole } from '../../database/entities';
import { Roles } from '../../decorator/customize';
import { CreateStockInDto } from './dto/create-stock-in.dto';
import { ImportStockInDto } from './dto/import-stock-in.dto';
import { StockInService } from './stock-in.service';

@Controller('stock-in')
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class StockInController {
  constructor(private readonly stockInService: StockInService) {}

  @Get('variants')
  findVariants() {
    return this.stockInService.findVariants();
  }

  @Get('analytics')
  findAnalytics() {
    return this.stockInService.findAnalytics();
  }

  @Post()
  create(@Body() dto: CreateStockInDto, @Req() req: { user: { _id: string } }) {
    return this.stockInService.create(dto, req.user._id);
  }

  @Post('import')
  import(@Body() dto: ImportStockInDto, @Req() req: { user: { _id: string } }) {
    return this.stockInService.createMany(dto.records, req.user._id);
  }

  @Get()
  findAll() {
    return this.stockInService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.stockInService.findOne(id);
  }
}
