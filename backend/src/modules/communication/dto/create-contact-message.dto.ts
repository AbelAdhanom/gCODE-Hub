import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

const CATEGORIES = ['general', 'training', 'consultancy', 'software', 'partnership', 'other'];

export class CreateContactMessageDto {
    @IsString()
    @MinLength(2)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    fullName: string;

    @IsEmail()
    @Transform(({ value }: { value: string }) => value?.trim().toLowerCase())
    email: string;

    @IsString()
    @MinLength(5)
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    subject: string;

    @IsString()
    @MinLength(10)
    @Transform(({ value }: { value: string }) => value?.trim())
    message: string;

    @IsOptional()
    @IsIn(CATEGORIES, { message: `category must be one of: ${CATEGORIES.join(', ')}` })
    category?: string;
}
