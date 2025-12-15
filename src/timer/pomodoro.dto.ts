import { IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class PomodoroSessionDto {
  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;
}

export class PomodoroRoundDto {
  constructor(totalSeconds: number) {
    this.totalSeconds = totalSeconds;
  }

  @IsNumber()
  totalSeconds: number;

  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;
}