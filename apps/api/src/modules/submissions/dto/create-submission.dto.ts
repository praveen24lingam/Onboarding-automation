import { IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateSubmissionDto {
  @IsString()
  @IsOptional()
  reflectionText?: string;

  @IsUrl()
  @IsOptional()
  fileUrl?: string;

  @IsUrl()
  @IsOptional()
  linkUrl?: string;
}
