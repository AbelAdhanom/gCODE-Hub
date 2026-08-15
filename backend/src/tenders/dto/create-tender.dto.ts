import { IsString, IsOptional, IsNumber, IsDateString, IsArray, IsEnum, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export enum TenderStatusEnum {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  CLOSED = 'closed',
}

export enum TenderCategoryEnum {
  TECHNOLOGY = 'Technology',
  SOFTWARE = 'Software',
  SERVICES = 'Services',
  CONSULTING = 'Consulting',
  INFRASTRUCTURE = 'Infrastructure',
  OTHER = 'Other',
}

export class CreateTenderDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000000) // ~1MB max for data URLs
  rfpUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requirements?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documents?: string[];

  @IsOptional()
  @IsString()
  budget?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  referenceNumber?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsDateString()
  deadline?: string;

  @IsOptional()
  @IsEnum(TenderStatusEnum)
  status?: TenderStatusEnum;
}
