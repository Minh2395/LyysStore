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
import { CreateStockOutDto } from './dto/create-stock-out.dto';
import { ImportStockOutDto } from './dto/import-stock-out.dto';
import { StockOutService } from './stock-out.service';

@Controller('stock-out')
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class StockOutController {
  constructor(private readonly stockOutService: StockOutService) {}

  @Get('variants')
  findVariants() {
    return this.stockOutService.findVariants();
  }

  @Get('analytics')
  findAnalytics() {
    return this.stockOutService.findAnalytics();
  }

  @Post()
  create(
    @Body() dto: CreateStockOutDto,
    @Req() req: { user: { _id: string } },
  ) {
    return this.stockOutService.create(dto, req.user._id);
  }

  @Post('import')
  import(
    @Body() dto: ImportStockOutDto,
    @Req() req: { user: { _id: string } },
  ) {
    return this.stockOutService.createMany(dto.records, req.user._id);
  }

  @Get()
  findAll() {
    return this.stockOutService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.stockOutService.findOne(id);
  }
}
