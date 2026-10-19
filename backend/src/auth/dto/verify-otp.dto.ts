import { IsEmail, IsString, Matches } from 'class-validator';

export class VerifyOtpDto {
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  email: string;

  @IsString()
  @Matches(/^\d{6}$/, { message: 'Verification code must be exactly 6 digits.' })
  otp: string;
}
