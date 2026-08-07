import {
    IsBoolean,
    IsDateString,
    IsOptional,
    IsString,
    IsUUID,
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
    @MaxLength(100)
    @Transform(({ value }: { value: string }) => value?.trim())
    department?: string;   // Software Dev | Training | Admin | Consultancy

    @IsOptional()
    @IsString()
    @MaxLength(50)
    type?: string;         // full-time | part-time | contract | internship

    @IsOptional()
    @IsString()
    @MaxLength(255)
    requiredEducation?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    requiredExperience?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    salaryRange?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    location?: string;

    @IsOptional()
    @IsUUID()
    categoryId?: string;

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @IsDateString({}, { message: 'deadline must be a valid date (YYYY-MM-DD)' })
    deadline?: string;
}
