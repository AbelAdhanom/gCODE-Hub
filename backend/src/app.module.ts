import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
// Basic controllers
import { AppController } from './app.controller';
import { AppService } from './app.service';
// Public API endpoints
import { PublicController } from './controllers/public.controller';

@Module({
    imports: [
        ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
    ],
    controllers: [AppController, PublicController],
    providers: [AppService],
})
export class AppModule {}
