import { IsString, Matches } from 'class-validator';

export class CreateWishlistDto {
  @IsString()
  @Matches(/^[a-f\d]{24}$/i)
  product_id: string;
}
