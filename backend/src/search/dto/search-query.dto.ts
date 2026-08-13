import {
  IsOptional,
  IsString,
  IsInt,
  Min,
  Max,
  IsIn,
  IsArray,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class SearchQueryDto {
  @IsString()
  @Transform(({ value }) => value?.trim())
  query: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsIn(['products', 'services', 'courses', 'jobs', 'tenders'], {
    each: true,
    message: 'Each type must be one of: products, services, courses, jobs, tenders'
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(v => v.trim()).filter(v => v);
    }
    return Array.isArray(value) ? value.map(v => v.trim()).filter(v => v) : [];
  })
  types?: string[] = ['products', 'services'];

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  categoryId?: string;

  @IsOptional()
  @IsString()
  @IsIn(['relevance', 'name', 'createdAt', 'price'], {
    message: 'Sort by must be one of: relevance, name, createdAt, price'
  })
  sortBy?: string = 'relevance';

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'], {
    message: 'Sort order must be asc or desc'
  })
  sortOrder?: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Page must be 1 or greater' })
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsInt()
  @Min(1, { message: 'Limit must be 1 or greater' })
  @Max(50, { message: 'Limit cannot exceed 50' })
  @Type(() => Number)
  limit?: number = 20;
}

export class SearchSuggestionsDto {
  @IsString()
  @Transform(({ value }) => value?.trim())
  query: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  @Type(() => Number)
  limit?: number = 5;
}
