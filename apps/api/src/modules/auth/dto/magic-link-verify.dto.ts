import { IsNotEmpty, IsString, Length } from 'class-validator';

export class MagicLinkVerifyDto {
  @IsString()
  @IsNotEmpty()
  @Length(128, 128)
  token!: string;
}
