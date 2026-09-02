import {
  IsString,
  IsOptional,
  IsNumber,
  IsUUID,
  MinLength,
  MaxLength,
  IsEmail,
  Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateTrainingApplicationDto {
  @IsUUID(4, { message: 'Service ID must be a valid UUID' })
  serviceId: string;

  @IsOptional()
  @IsUUID(4, { message: 'User ID must be a valid UUID' })
  userId?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  trainingName?: string;

  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(255, { message: 'Name cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  name: string;

  @IsString()
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @Transform(({ value }) => value?.trim().toLowerCase())
  email: string;

  @IsString()
  @MinLength(7, { message: 'Phone number must be at least 7 characters long' })
  @MaxLength(30, { message: 'Phone number cannot exceed 30 characters' })
  @Transform(({ value }) => value?.trim())
  phone: string;

  @IsString()
  @MinLength(2, { message: 'Organization name must be at least 2 characters long' })
  @MaxLength(255, { message: 'Organization name cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  organization: string;

  @IsNumber({}, { message: 'Participant count must be a valid number' })
  @Min(1, { message: 'There must be at least 1 participant' })
  @Type(() => Number)
  participantCount: number;

  @IsString()
  @MinLength(2, { message: 'Preferred dates must be at least 2 characters long' })
  @MaxLength(255, { message: 'Preferred dates cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  preferredDates: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  specialRequirements?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  message?: string;
}
