import {
    IsBoolean,
    IsDateString,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateJobDto {
    @IsString()
    @MinLength(3)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    title: string;

    @IsString()
    @MinLength(3)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    slug: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    description?: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    requirements?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    type?: string;   // full-time | part-time | contract | internship

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @IsDateString({}, { message: 'deadline must be a valid date (YYYY-MM-DD)' })
    deadline?: string;
}
