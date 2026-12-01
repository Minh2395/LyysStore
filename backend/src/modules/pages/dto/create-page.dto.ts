import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PageType, UserRole } from '../../../database/entities';

export class CreatePageDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsString()
  @MaxLength(255)
  slug: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsEnum(PageType)
  type?: PageType;

  @IsOptional()
  @IsBoolean()
  is_published?: boolean;

  @IsOptional()
  @IsArray()
  @IsEnum(UserRole, { each: true })
  access_roles?: UserRole[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  access_user_ids?: string[];

  @IsOptional()
  @IsBoolean()
  is_access_restricted?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  banner_url?: string;

  @IsOptional()
  @IsString()
  seo_title?: string;

  @IsOptional()
  @IsString()
  seo_description?: string;
}
