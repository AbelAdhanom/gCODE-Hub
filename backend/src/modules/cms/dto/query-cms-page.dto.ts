import { IsOptional, IsString } from 'class-validator';

export class QueryCmsPageDto {
    @IsOptional()
    @IsString()
    lang?: 'en' | 'am';
}
