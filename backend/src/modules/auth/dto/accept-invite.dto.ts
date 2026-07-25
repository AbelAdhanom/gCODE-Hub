import { IsString, Matches, MinLength } from 'class-validator';

export class AcceptInviteDto {
    @IsString()
    @MinLength(10)
    @Matches(/(?=.*[A-Z])(?=.*[0-9])/, {
        message: 'Password must contain at least one uppercase letter and one number',
    })
    password: string;
}
