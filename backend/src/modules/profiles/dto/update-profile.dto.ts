import {
    IsDateString,
    IsIn,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
    Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';

const ALLOWED_GENDERS = ['Male', 'Female', 'Other', 'PreferNotToSay'];
const ALLOWED_LANGS = ['en', 'am'];

export class UpdateProfileDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    @Transform(({ value }: { value: string }) => value?.trim())
    firstName?: string;

    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(50)
    @Transform(({ value }: { value: string }) => value?.trim())
    lastName?: string;

    @IsOptional()
    @IsString()
    @Matches(/^\+?[0-9\s\-().]{7,20}$/, { message: 'Invalid phone number' })
    phone?: string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    @Transform(({ value }: { value: string }) => value?.trim())
    bio?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    @Transform(({ value }: { value: string }) => value?.trim())
    address?: string;

    @IsOptional()
    @IsIn(ALLOWED_GENDERS, { message: `gender must be one of: ${ALLOWED_GENDERS.join(', ')}` })
    gender?: string;

    @IsOptional()
    @IsDateString({}, { message: 'dateOfBirth must be a valid date (YYYY-MM-DD)' })
    dateOfBirth?: string;

    @IsOptional()
    @IsIn(ALLOWED_LANGS, { message: `preferredLanguage must be one of: ${ALLOWED_LANGS.join(', ')}` })
    preferredLanguage?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    timeZone?: string;

    @IsOptional()
    @IsString()
    linkedinUrl?: string;

    @IsOptional()
    @IsString()
    githubUrl?: string;
}
