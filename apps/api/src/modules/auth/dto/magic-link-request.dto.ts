import { IsEmail, IsNotEmpty } from 'class-validator';

export class MagicLinkRequestDto {
  @IsEmail()
  @IsNotEmpty()
  personal_email!: string;
}
