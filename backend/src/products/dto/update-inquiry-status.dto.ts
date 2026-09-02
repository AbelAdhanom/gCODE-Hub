import { IsString, IsEnum } from 'class-validator';
import { LeadStatus } from './create-software-inquiry.dto';

export class UpdateInquiryStatusDto {
  @IsEnum(LeadStatus)
  status: LeadStatus;
}
