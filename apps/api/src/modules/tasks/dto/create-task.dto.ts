import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsString, Matches, Min } from 'class-validator';
import { OnboardingStage, ReviewType } from '@navgurukul/types';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/)
  slug!: string;

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsEnum(OnboardingStage)
  stage!: OnboardingStage;

  @IsInt()
  @Min(1)
  sequenceOrder!: number;

  @IsEnum(ReviewType)
  reviewType!: ReviewType;

  @IsString()
  @IsNotEmpty()
  submissionType!: 'TEXT' | 'FILE' | 'LINK' | 'NONE';

  @IsInt()
  @Min(1)
  dueDaysFromStageStart!: number;

  @IsBoolean()
  isMandatory!: boolean;
}
