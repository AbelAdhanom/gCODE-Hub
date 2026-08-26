import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateApplicantStatusDto {
  @IsIn(['submitted', 'under_review', 'shortlisted', 'rejected', 'hired'])
  status: 'submitted' | 'under_review' | 'shortlisted' | 'rejected' | 'hired';

  @IsOptional()
  @IsString()
  notes?: string;
}
