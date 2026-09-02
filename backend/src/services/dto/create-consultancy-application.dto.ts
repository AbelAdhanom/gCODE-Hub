import {
  IsString,
  IsOptional,
  IsEmail,
  MinLength,
  MaxLength,
  IsUUID,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateConsultancyApplicationDto {
  @IsUUID(4, { message: 'Service ID must be a valid UUID' })
  serviceId: string;

  @IsOptional()
  @IsUUID(4, { message: 'User ID must be a valid UUID' })
  userId?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  consultancyName?: string;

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

  @IsString()
  @MinLength(2, { message: 'Preferred date must be at least 2 characters long' })
  @MaxLength(255, { message: 'Preferred date cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  preferredDate: string;

  @IsString()
  @MinLength(2, { message: 'Preferred time must be at least 2 characters long' })
  @MaxLength(255, { message: 'Preferred time cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  preferredTime: string;

  @IsString()
  @MinLength(2, { message: 'Subject must be at least 2 characters long' })
  @MaxLength(255, { message: 'Subject cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  subject: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  message?: string;
}