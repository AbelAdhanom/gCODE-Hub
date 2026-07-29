import { IsString, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpsertSettingDto {
    @IsString()
    @MinLength(1)
    @Transform(({ value }: { value: string }) => value?.trim())
    value: string;
}
