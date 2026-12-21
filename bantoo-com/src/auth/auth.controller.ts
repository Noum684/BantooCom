import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/reset-password.dto';
import { TwoFactorLoginDto } from './twofactor/dto/two-factor.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { GoogleIdentity } from './strategies/google.strategy';

type AuthReq = Request & { user: { userId: string } };

const meta = (req: Request) => ({ ip: req.ip, userAgent: req.headers['user-agent'] });

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService, private config: ConfigService) {}

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('register')
  register(@Body() dto: RegisterDto, @Req() req: Request) {
    return this.authService.register(dto, meta(req));
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.authService.login(dto, meta(req));
  }

  /** Seconde étape de la connexion quand la double authentification est activée. */
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('2fa/login')
  loginTwoFactor(@Body() dto: TwoFactorLoginDto, @Req() req: Request) {
    return this.authService.loginWithTwoFactor(dto, meta(req));
  }

  /** Démarre la connexion Google : redirige le navigateur vers Google. */
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @UseGuards(GoogleAuthGuard)
  @Get('google')
  googleLogin() {
    /* géré par Passport */
  }

  /** Retour de Google : redirige vers le front avec le jeton d'accès (ou le jeton 2FA, ou une erreur). */
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleCallback(@Req() req: Request & { user?: GoogleIdentity | null }, @Res() res: Response) {
    const front = (this.config.get<string>('FRONTEND_URL') || 'http://localhost:4200').replace(/\/$/, '');
    const failed = `${front}/login?error=google_failed`;
    if (!req.user) return res.redirect(failed);

    try {
      const r = await this.authService.loginWithGoogle(req.user, meta(req));
      if ('twoFactorToken' in r) {
        return res.redirect(`${front}/login?twoFactorToken=${encodeURIComponent(r.twoFactorToken)}`);
      }
      return res.redirect(`${front}/auth/google/success?token=${encodeURIComponent(r.accessToken)}`);
    } catch {
      return res.redirect(failed);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: AuthReq) {
    return this.authService.findById(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout-all')
  logoutAll(@Req() req: AuthReq) {
    return this.authService.logoutAll(req.user.userId, meta(req));
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto, @Req() req: Request) {
    return this.authService.forgotPassword(dto.email, meta(req));
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto, @Req() req: Request) {
    return this.authService.resetPassword(dto.token, dto.newPassword, meta(req));
  }
}
