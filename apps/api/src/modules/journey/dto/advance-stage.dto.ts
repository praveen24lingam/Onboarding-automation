import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class AdvanceStageDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  reason!: string;
}
