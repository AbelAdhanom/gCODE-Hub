import {
    IsBoolean,
    IsDecimal,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    MinLength,
    IsArray,
    IsInt,
    Min,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateProductDto {
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    name: string;

    @IsString()
    @MinLength(2)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    slug: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    description?: string;

    @IsOptional()
    @IsString()
    imageUrl?: string;

    @IsOptional()
    @IsDecimal({ decimal_digits: '0,2' })
    price?: string;

    @IsOptional()
    @IsString()
    @MaxLength(10)
    currency?: string;

    @IsOptional()
    @IsUUID()
    categoryId?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    tags?: string[];

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    sortOrder?: number;
}
