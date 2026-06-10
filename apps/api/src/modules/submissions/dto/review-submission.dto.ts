import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export class ReviewSubmissionDto {
  @IsEnum(['APPROVE', 'REQUEST_REVISION'])
  action!: 'APPROVE' | 'REQUEST_REVISION';

  @IsString()
  @IsOptional()
  @MaxLength(1000)
  notes?: string;
}
