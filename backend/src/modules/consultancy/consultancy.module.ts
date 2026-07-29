import { Module } from '@nestjs/common';
import { ConsultancyController } from './consultancy.controller';
import { ConsultancyService } from './consultancy.service';

@Module({
    controllers: [ConsultancyController],
    providers: [ConsultancyService],
    exports: [ConsultancyService],
})
export class ConsultancyModule {}
