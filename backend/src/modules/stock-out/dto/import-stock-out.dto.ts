import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, ValidateNested } from 'class-validator';
import { CreateStockOutDto } from './create-stock-out.dto';

export class ImportStockOutDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateStockOutDto)
  records: CreateStockOutDto[];
}
