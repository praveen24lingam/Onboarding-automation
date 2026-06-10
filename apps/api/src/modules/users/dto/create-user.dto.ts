import { IsEmail, IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export enum StaffUserRole {
  PNC = 'PNC',
  MANAGER = 'MANAGER',
  BUDDY = 'BUDDY',
}

export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name!: string;

  @IsEnum(StaffUserRole)
  role!: StaffUserRole;
}
