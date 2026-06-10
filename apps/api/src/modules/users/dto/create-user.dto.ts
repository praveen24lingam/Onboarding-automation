import { IsEmail, IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export const StaffUserRole = {
  PNC: 'PNC',
  MANAGER: 'MANAGER',
  BUDDY: 'BUDDY',
} as const;

export type StaffUserRole = (typeof StaffUserRole)[keyof typeof StaffUserRole];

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
