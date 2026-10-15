import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUrl, MaxLength, IsUUID } from 'class-validator';

export class CreateConsultationDto {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  subject: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  contactPhone?: string;

  @IsOptional()
  @IsDateString()
  preferredDate?: string;

  @IsOptional()
  @IsString()
  attachmentUrl?: string;
}