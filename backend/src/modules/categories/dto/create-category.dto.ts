import {
    IsBoolean,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    MinLength,
    IsArray,
    IsInt,
    Min,
    IsIn,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateCategoryDto {
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    @Transform(({ value }: { value: string }) => value?.trim())
    name: string;

    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    @Transform(({ value }: { value: string }) => value?.trim().toLowerCase().replace(/\s+/g, '-'))
    slug?: string;

    @IsString()
    @IsIn(['product', 'service', 'job', 'tender', 'course'])
    type: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    description?: string;

    @IsOptional()
    @IsUUID()
    parentId?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    tags?: string[];

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    sortOrder?: number;
}