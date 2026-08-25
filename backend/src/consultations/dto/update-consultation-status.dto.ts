import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { LeadStatus } from '@prisma/client';

export class UpdateConsultationStatusDto {
  @IsUUID()
  id: string;

  @IsEnum(LeadStatus)
  status: LeadStatus;

  @IsOptional()
  @IsString()
  meetingNotes?: string;
}