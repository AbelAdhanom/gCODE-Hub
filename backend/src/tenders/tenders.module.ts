import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TendersService } from './tenders.service';
import { TendersRepository } from './tenders.repository';
import { PublicTendersController } from './public-tenders.controller';
import { AdminTendersController } from './admin-tenders.controller';

@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [TendersService, TendersRepository],
  controllers: [PublicTendersController, AdminTendersController],
  exports: [TendersService, TendersRepository],
})
export class TendersModule {}
