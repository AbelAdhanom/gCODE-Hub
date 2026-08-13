import { IsString, IsOptional, IsNumber, IsUUID, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryApplicantDto {
  @IsString()
  @IsOptional()
  vacancyId?: string;

  @IsString()
  @IsOptional()
  pipelineStage?: string; // applied | shortlisted | interviewed | offered | rejected | hired

  @IsString()
  @IsOptional()
  status?: string; // submitted | under_review | shortlisted | rejected | hired

  @IsString()
  @IsOptional()
  search?: string; // Search in user name or email

  @IsString()
  @IsOptional()
  sortBy?: string; // appliedAt | rating | pipelineStage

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
