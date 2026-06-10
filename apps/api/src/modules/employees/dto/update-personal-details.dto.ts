import { IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdatePersonalDetailsDto {
  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  emergencyContactName?: string;

  @IsString()
  @IsOptional()
  emergencyContactPhone?: string;

  @IsString()
  @IsOptional()
  bankAccountNumber?: string;

  @IsString()
  @IsOptional()
  bankIfsc?: string;

  @IsUrl()
  @IsOptional()
  profilePhotoUrl?: string;
}
