import {
  IsString,
  IsOptional,
  IsNumber,
  IsUUID,
  IsArray,
  IsBoolean,
  MinLength,
  MaxLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateServiceOfferingDto {
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(255, { message: 'Name cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  name: string;

  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Slug must be at least 2 characters long' })
  @MaxLength(255, { message: 'Slug cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim().toLowerCase())
  slug?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  description?: string;

  @IsOptional()
  @IsString()
  iconUrl?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  videoUrl?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a valid number with up to two decimal places' })
  @Type(() => Number)
  price?: number;

  @IsOptional()
  @IsString()
  @MaxLength(10, { message: 'Currency code cannot exceed 10 characters' })
  currency?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Duration cannot exceed 100 characters' })
  @Transform(({ value }) => value?.trim())
  duration?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'Target audience cannot exceed 255 characters' })
  @Transform(({ value }) => value?.trim())
  targetAudience?: string;

  @IsOptional()
  @Transform(({ value }) => (!value || (typeof value === 'string' && value.trim() === '') ? undefined : value))
  @IsUUID(4, { message: 'Category ID must be a valid UUID' })
  categoryId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => 
    Array.isArray(value) ? value.map(v => v.trim().toLowerCase()).filter(v => v) : []
  )
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isArchived?: boolean;
}
