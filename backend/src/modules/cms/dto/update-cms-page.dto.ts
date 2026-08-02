import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateCmsPageDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @Transform(({ value }: { value: string }) => value?.trim())
    title?: string;

    @IsOptional()
    @IsString()
    @MinLength(2)
    @Transform(({ value }: { value: string }) => value?.trim())
    titleAm?: string;

    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsString()
    contentAm?: string;

    @IsOptional()
    @IsBoolean()
    isPublished?: boolean;
}
