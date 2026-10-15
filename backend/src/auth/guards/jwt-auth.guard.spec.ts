import { Controller, Get, INestApplication, Request, UseGuards } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import request from 'supertest';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtStrategy } from '../strategies/jwt.strategy';

@Controller('protected')
class ProtectedController {
  @Get()
  @UseGuards(JwtAuthGuard)
  getUser(@Request() req: any) {
    return req.user;
  }
}

describe('JwtAuthGuard', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  beforeEach(async () => {
    process.env.NODE_ENV = 'development';
    process.env.JWT_SECRET = 'test-secret';

    const module = await Test.createTestingModule({
      controllers: [ProtectedController],
      imports: [
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({
          secret: process.env.JWT_SECRET,
          signOptions: { expiresIn: '1h' },
        }),
      ],
      providers: [JwtAuthGuard, JwtStrategy],
    }).compile();

    app = module.createNestApplication();
    await app.init();
    jwtService = module.get(JwtService);
  });

  afterEach(async () => {
    await app.close();
  });

  it('validates a normal Bearer token instead of replacing it with a mock user', async () => {
    const token = jwtService.sign({
      sub: 'real-user-id',
      email: 'user@example.com',
      role: 'learner',
    });

    const response = await request(app.getHttpServer())
      .get('/protected')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual({
      userId: 'real-user-id',
      id: 'real-user-id',
      email: 'user@example.com',
      role: 'learner',
    });
  });

  it('supports explicit development mock tokens', async () => {
    const response = await request(app.getHttpServer())
      .get('/protected')
      .set('Authorization', 'mock-development-token')
      .expect(200);

    expect(response.body).toEqual({
      userId: 'mock-admin-id',
      email: 'admin@gcode.com.et',
      role: 'admin',
    });
  });
});
