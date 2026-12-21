import { ExecutionContext, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  constructor(private readonly config: ConfigService) {
    super();
  }

  canActivate(ctx: ExecutionContext) {
    if (!this.config.get('GOOGLE_CLIENT_ID') || !this.config.get('GOOGLE_CLIENT_SECRET')) {
      throw new ServiceUnavailableException("La connexion Google n'est pas configurée");
    }
    return super.canActivate(ctx);
  }

  /** Ne lève jamais d'erreur : un refus ou un échec côté Google devient `req.user = null`, et le contrôleur redirige vers le front. */
  handleRequest(_err: unknown, user: any) {
    return user || null;
  }
}
