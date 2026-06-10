import { IsEnum, IsOptional, IsString } from 'class-validator';
import { StaffUserRole } from './create-user.dto';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEnum(StaffUserRole)
  @IsOptional()
  role?: StaffUserRole;
}
