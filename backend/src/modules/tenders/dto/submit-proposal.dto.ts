import { IsOptional, IsString, IsUrl } from 'class-validator';
import { Transform } from 'class-transformer';

export class SubmitProposalDto {
    @IsOptional()
    @IsString()
    @IsUrl({}, { message: 'proposalUrl must be a valid URL' })
    proposalUrl?: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    notes?: string;
}
