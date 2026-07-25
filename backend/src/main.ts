import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { env } from './config/env.config';

async function bootstrap() {
    // Validate required env vars before the app starts
    const { port, frontendUrl, nodeEnv } = env;

    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix('api/v1');

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,           // strip unknown fields
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    app.enableCors({
        origin: frontendUrl,
        credentials: true,
    });

    await app.listen(port);
    console.log(`[${nodeEnv}] Application running on port ${port}`);
}

bootstrap();
