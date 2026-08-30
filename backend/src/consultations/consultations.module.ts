import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { ConsultationsController } from './consultations.controller';
import { AdminConsultationsController } from './admin-consultations.controller';
import { PublicConsultationsController } from './public-consultations.controller';
import { ConsultationsService } from './consultations.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ConsultationsController, AdminConsultationsController, PublicConsultationsController],
  providers: [ConsultationsService],
})
export class ConsultationsModule {}