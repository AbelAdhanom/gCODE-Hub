import { IsOptional, IsString, IsIn } from 'class-validator';

export class QueryCoursesDto {
    @IsOptional()
    @IsString()
    category?: string;

    @IsOptional()
    @IsString()
    @IsIn(['beginner', 'intermediate', 'advanced'])
    level?: string;

    @IsOptional()
    @IsString()
    @IsIn(['online', 'in-person', 'hybrid'])
    deliveryMode?: string;
}
