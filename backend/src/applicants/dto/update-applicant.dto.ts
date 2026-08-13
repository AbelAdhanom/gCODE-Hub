import { IsString, IsOptional, IsNumber, IsArray, Min, Max } from 'class-validator';

export class UpdateApplicantDto {
  @IsString()
  @IsOptional()
  pipelineStage?: string; // applied | shortlisted | interviewed | offered | rejected | hired

  @IsString()
  @IsOptional()
  status?: string; // submitted | under_review | shortlisted | rejected | hired

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(5)
  rating?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsArray()
  @IsOptional()
  interviewDates?: string[];

  @IsString()
  @IsOptional()
  cvUrl?: string;

  @IsString()
  @IsOptional()
  coverLetter?: string;
}
