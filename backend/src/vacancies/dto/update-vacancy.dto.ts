import { IsString, IsOptional, IsDateString, IsArray, MinLength, MaxLength } from 'class-validator';

export class UpdateVacancyDto {
  @IsString()
  @IsOptional()
  @MinLength(5)
  @MaxLength(255)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  description?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  department?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  type?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  requiredEducation?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  requiredExperience?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  salaryRange?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  location?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  imageUrl?: string;

  @IsString()
  @IsOptional()
  @MaxLength(50)
  genderPreference?: string;

  @IsArray()
  @IsOptional()
  tags?: string[];

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsDateString()
  @IsOptional()
  deadline?: string;

  @IsString()
  @IsOptional()
  status?: string; // draft | published | closed
}
