import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
import { OnboardingStage, ReviewType } from '@navgurukul/types';

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  @Matches(/^[a-z0-9-]+$/)
  slug?: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(OnboardingStage)
  @IsOptional()
  stage?: OnboardingStage;

  @IsInt()
  @Min(1)
  @IsOptional()
  sequenceOrder?: number;

  @IsEnum(ReviewType)
  @IsOptional()
  reviewType?: ReviewType;

  @IsString()
  @IsOptional()
  submissionType?: 'TEXT' | 'FILE' | 'LINK' | 'NONE';

  @IsInt()
  @Min(1)
  @IsOptional()
  dueDaysFromStageStart?: number;

  @IsBoolean()
  @IsOptional()
  isMandatory?: boolean;
}
