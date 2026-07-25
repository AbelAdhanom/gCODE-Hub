import { IsEmail, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateInviteDto {
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(2)
    fullName: string;

    @IsInt()
    roleId: number;

    @IsInt()
    @IsOptional()
    branchId?: number;
}
