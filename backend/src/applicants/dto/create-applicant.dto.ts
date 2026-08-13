import { IsString, IsNotEmpty, IsOptional, IsUUID, IsArray } from 'class-validator';

export class CreateApplicantDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  vacancyId: string;

  @IsString()
  @IsNotEmpty()
  @IsUUID()
  userId: string;

  @IsString()
  @IsOptional()
  cvUrl?: string;

  @IsString()
  @IsOptional()
  coverLetter?: string;

  @IsArray()
  @IsOptional()
  interviewDates?: string[];
}
