import { IsBoolean, IsDateString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdatePortfolioDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    title?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    client?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsString()
    imageUrl?: string;

    @IsOptional()
    @IsString()
    projectUrl?: string;

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;

    @IsOptional()
    @IsDateString()
    completedAt?: string;
}
