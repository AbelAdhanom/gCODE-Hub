import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateConsultancyRequestDto {
    // Full name of the person submitting — stored via userId link if authenticated,
    // or as a guest field for public submissions.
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
    @MinLength(20)
    @Transform(({ value }: { value: string }) => value?.trim())
    description: string;

    @IsOptional()
    @IsString()
    attachmentUrl?: string;
}
