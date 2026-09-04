import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryVacancyDto {
  @IsString()
  @IsOptional()
  search?: string; // Search in title, description, department

  @IsString()
  @IsOptional()
  department?: string;

  @IsString()
  @IsOptional()
  status?: string; // draft | published | closed

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsString()
  @IsOptional()
  type?: string; // internship | vacancy

  @IsString()
  @IsOptional()
  sortBy?: string; // createdAt | title | applicantCount | deadline

  @IsString()
  @IsOptional()
  sortOrder?: string; // asc | desc

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number;
}
