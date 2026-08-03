import { IsOptional, IsString, IsUrl } from 'class-validator';
import { Transform } from 'class-transformer';

export class ApplyJobDto {
    @IsOptional()
    @IsString()
    @IsUrl({}, { message: 'cvUrl must be a valid URL' })
    cvUrl?: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    coverLetter?: string;
}
