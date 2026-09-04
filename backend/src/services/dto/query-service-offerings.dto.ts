import {
  IsOptional,
  IsString,
  IsBoolean,
  IsUUID,
  IsIn,
  IsInt,
  Min,
  Max,
  IsArray,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class QueryServiceOfferingsDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  search?: string;

  @IsOptional()
  @IsUUID(4, { message: 'Category ID must be a valid UUID' })
  categoryId?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim().toLowerCase())
  tag?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(v => v.trim().toLowerCase()).filter(v => v);
    }
    return Array.isArray(value) ? value.map(v => v.trim().toLowerCase()).filter(v => v) : [];
  })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isPublished?: boolean;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isArchived?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(['name', 'createdAt', 'sortOrder'], {
    message: 'Sort by must be one of: name, createdAt, sortOrder'
  })
  sortBy?: string = 'sortOrder';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'], {
    message: 'Sort order must be asc or desc'
  })
  sortOrder?: 'asc' | 'desc' = 'asc';

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Page must be 1 or greater' })
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Limit must be 1 or greater' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  @Type(() => Number)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  @IsIn(['en', 'am'], {
    message: 'Language must be en (English) or am (Amharic)'
  })
  language?: 'en' | 'am' = 'en';
}
