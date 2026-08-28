import { IsEmail, IsOptional, IsString, MinLength, Matches, MaxLength } from 'class-validator';

export class RegisterEventDto {
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(255, { message: 'Name must not exceed 255 characters' })
  name: string;

  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @IsString()
  @MinLength(7, { message: 'Phone number must be at least 7 characters long' })
  @MaxLength(20, { message: 'Phone number must not exceed 20 characters' })
  @Matches(/^\+?[0-9\s().-]{7,20}$/, { message: 'Phone number format is invalid' })
  phone: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Message must not exceed 1000 characters' })
  message?: string;
}
