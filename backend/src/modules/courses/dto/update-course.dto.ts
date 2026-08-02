import {
    IsBoolean,
    IsDateString,
    IsDecimal,
    IsInt,
    IsOptional,
    IsString,
    IsUUID,
    MaxLength,
    MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateCourseDto {
    @IsOptional()
    @IsString()
    @MinLength(3)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    title?: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }: { value: string }) => value?.trim())
    description?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    category?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    level?: string;

    @IsOptional()
    @IsString()
    @MaxLength(50)
    deliveryMode?: string;

    @IsOptional()
    @IsInt()
    capacity?: number;

    @IsOptional()
    @IsDecimal({ decimal_digits: '0,2' }, { message: 'price must be a valid decimal' })
    price?: string;

    @IsOptional()
    @IsString()
    @MaxLength(10)
    currency?: string;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @IsUUID()
    trainerId?: string;

    @IsOptional()
    @IsInt()
    branchId?: number;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    lmsExternalId?: string;
}
