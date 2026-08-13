import { IsString, IsOptional, IsNumber, IsDateString, IsArray, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateTenderDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  rfpUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredDocuments?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  legalDocuments?: string[];

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  estimatedBudget?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsString()
  referenceNumber?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsDateString()
  deadline?: string;
}
