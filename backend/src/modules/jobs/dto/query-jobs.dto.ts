import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';

const ALLOWED_TYPES = ['full-time', 'part-time', 'contract', 'internship'];

export class QueryJobsDto {
    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    search?: string;

    @IsOptional()
    @IsIn(ALLOWED_TYPES, { message: `type must be one of: ${ALLOWED_TYPES.join(', ')}` })
    type?: string;

    @IsOptional()
    @IsString()
    department?: string;

    @IsOptional()
    @Transform(({ value }: { value: string }) => value === 'true')
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit?: number = 10;
}
