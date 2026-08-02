import { IsEmail, IsNumber, IsOptional, IsPositive, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateSoftwareInquiryDto {
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    fullName: string;

    @IsEmail()
    @Transform(({ value }: { value: string }) => value?.trim().toLowerCase())
    email: string;

    @IsString()
    @MinLength(2)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    projectName: string;

    @IsString()
    @MinLength(20)
    @Transform(({ value }: { value: string }) => value?.trim())
    scope: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    budget?: number;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    @Transform(({ value }: { value: string }) => value?.trim())
    timeline?: string;

    @IsOptional()
    @IsString()
    attachmentUrl?: string;
}
