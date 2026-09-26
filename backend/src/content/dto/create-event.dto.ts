import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, IsEnum, Min, Max, MaxLength, MinLength, IsUrl } from 'class-validator';
import { Type } from 'class-transformer';
import { EventStatus } from '@prisma/client';

export class CreateEventDto {
  @IsString()
  @MinLength(3, { message: 'Title must be at least 3 characters long' })
  @MaxLength(255, { message: 'Title must not exceed 255 characters' })
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: 'Description must not exceed 2000 characters' })
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'Location must not exceed 255 characters' })
  location?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'Capacity must be at least 1' })
  @Max(10000, { message: 'Capacity must not exceed 10000' })
  capacity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Fee must not exceed 100 characters' })
  fee?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0, { message: 'Fee amount cannot be negative' })
  feeAmount?: number;

  @IsEnum(EventStatus, { message: 'Status must be one of: upcoming, ongoing, completed, cancelled' })
  @IsOptional()
  status?: EventStatus;

  @IsOptional()
  @IsDateString({}, { message: 'Start date must be a valid ISO date string' })
  startsAt?: string;

  @IsOptional()
  @IsDateString({}, { message: 'End date must be a valid ISO date string' })
  endsAt?: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Category must not exceed 100 characters' })
  category?: string;

  @IsOptional()
  @IsUrl({}, { message: 'Image URL must be a valid URL' })
  imageUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;
}