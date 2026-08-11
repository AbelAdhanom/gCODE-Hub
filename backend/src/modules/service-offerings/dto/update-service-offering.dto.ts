import { PartialType } from '@nestjs/mapped-types';
import { CreateServiceOfferingDto } from './create-service-offering.dto';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateServiceOfferingDto extends PartialType(CreateServiceOfferingDto) {
    @IsOptional()
    @IsBoolean()
    isArchived?: boolean;
}
