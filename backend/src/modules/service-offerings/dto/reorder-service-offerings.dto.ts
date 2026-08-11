import { IsArray, IsInt, IsUUID, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ReorderServiceItemDto {
    @IsUUID()
    id: string;

    @IsInt()
    @Min(0)
    sortOrder: number;
}

export class ReorderServiceOfferingsDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ReorderServiceItemDto)
    items: ReorderServiceItemDto[];
}
