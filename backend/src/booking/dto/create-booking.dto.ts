import {
  IsDateString,
  IsMongoId,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';

export class CreateBookingDto {
  @IsOptional()
  @IsMongoId()
  tutorId?: string;

  @IsOptional()
  @IsMongoId()
  tutor?: string;

  @IsDateString()
  startTime!: string;

  @IsDateString()
  endTime!: string;

  @IsOptional()
  @IsString()
  topic?: string;

  @IsOptional()
  @IsString()
  title?: string;
}

export class UpdateRecordingDto {
  @IsUrl({ require_tld: false })
  url!: string;
}
