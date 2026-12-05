import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { UserRole } from '../../../database/entities';

export class CreatePageRouteDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  @MaxLength(512)
  route_path: string;

  @IsOptional()
  @IsBoolean()
  is_system_route?: boolean;

  @IsOptional()
  @IsBoolean()
  is_protected?: boolean;

  @IsOptional()
  @IsBoolean()
  is_access_restricted?: boolean;

  @IsOptional()
  @IsArray()
  @IsEnum(UserRole, { each: true })
  access_roles?: UserRole[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  access_user_ids?: string[];
}
