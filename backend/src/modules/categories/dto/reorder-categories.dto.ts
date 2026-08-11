import { IsArray, IsInt, IsUUID, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ReorderItemDto {
    @IsUUID()
    id: string;

    @IsInt()
    @Min(0)
    sortOrder: number;
}

export class ReorderCategoriesDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ReorderItemDto)
    items: ReorderItemDto[];
}