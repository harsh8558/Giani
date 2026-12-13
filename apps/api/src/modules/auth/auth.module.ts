import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AccessGuard } from '../../common/access.guard';
import { AuthController } from './auth.controller';
import { AuthService, Database } from './auth.service';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.AUTH_SIGNING_KEY;
        if (!secret || secret.length < 32)
          throw new Error('Set AUTH_SIGNING_KEY before starting the API');
        return { secret };
      },
    }),
  ],
  controllers: [AuthController],
  exports: [Database],
  providers: [
    Database,
    AuthService,
    { provide: APP_GUARD, useClass: AccessGuard },
  ],
})
export class AuthModule {}
