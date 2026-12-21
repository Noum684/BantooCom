import { Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from './user/entities/user.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { TwoFactorService } from './twofactor/two-factor.service';
import { TwoFactorController } from './twofactor/two-factor.controller';
import { MailModule } from '../mail/mail.module';
import { CompanyModule } from '../company/company.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '7d' },
      }),
    }),
    MailModule,
    CompanyModule,
  ],
  controllers: [AuthController, TwoFactorController],
  providers: [AuthService, JwtStrategy, GoogleStrategy, TwoFactorService],
  exports: [AuthService, JwtModule, TwoFactorService],
})
export class AuthModule {}
