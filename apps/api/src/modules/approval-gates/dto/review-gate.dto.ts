import { IsEnum, IsOptional, IsString } from 'class-validator';
export class ReviewGateDto {
  @IsEnum(['APPROVED','REJECTED'])
  status!: 'APPROVED'|'REJECTED';
  @IsString()
  @IsOptional()
  notes?: string;
}
