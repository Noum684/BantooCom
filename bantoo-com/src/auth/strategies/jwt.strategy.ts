import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';

interface JwtPayload {
  sub: string;
  email: string;
  /** Version des jetons de l'utilisateur au moment de l'émission. */
  tv?: number;
  /** Présent uniquement sur le jeton intermédiaire de la double authentification. */
  purpose?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      // Plus de secret de secours : si JWT_SECRET manque, l'application refuse de démarrer.
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /**
   * Relit l'utilisateur à chaque requête : un compte suspendu, supprimé ou dont les sessions ont été
   * révoquées (changement de mot de passe, suspension par l'admin plateforme) perd l'accès immédiatement.
   * Les permissions ne sont PAS dans le jeton : elles sont résolues par PermissionsGuard (src/roles).
   */
  async validate(payload: JwtPayload) {
    if (payload.purpose) throw new UnauthorizedException(); // jeton 2FA : pas un jeton d'accès

    const user = await this.users.findOne({
      where: { id: payload.sub },
      select: { id: true, email: true, status: true, tokenVersion: true },
    });

    if (!user || user.status === 'inactive' || user.tokenVersion !== (payload.tv ?? 0)) {
      throw new UnauthorizedException('Session expirée');
    }

    return { userId: user.id, email: user.email };
  }
}
