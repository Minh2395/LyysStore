import { PartialType } from '@nestjs/mapped-types';
import { CreatePageRouteDto } from './create-page-route.dto';

export class UpdatePageRouteDto extends PartialType(CreatePageRouteDto) {}
