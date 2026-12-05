import { IsIn, IsString, MinLength } from 'class-validator';

export class OauthLoginDto {
  @IsIn(['google', 'facebook'])
  provider: 'google' | 'facebook';

  @IsString()
  @MinLength(1)
  access_token: string;
}
