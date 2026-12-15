import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { User } from '../user/entities/user.entity';

/**
 * Réservé aux administrateurs de la PLATEFORME (colonne User.isPlatformAdmin).
 * À placer APRÈS JwtAuthGuard : @UseGuards(JwtAuthGuard, PlatformAdminGuard).
 *
 * Le droit est relu en base à chaque appel (jamais lu dans le jeton) : retirer
 * le droit d'un administrateur, ou désactiver son compte, agit immédiatement.
 * DataSource est fourni globalement par TypeORM : aucun import de module requis.
 */
@Injectable()
export class PlatformAdminGuard implements CanActivate {
  constructor(private readonly dataSource: DataSource) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const userId: string | undefined = req.user?.userId;
    if (!userId) throw new UnauthorizedException();

    const user = await this.dataSource
      .getRepository(User)
      .findOne({ where: { id: userId }, select: ['id', 'status', 'isPlatformAdmin'] });

    if (!user || user.status === 'inactive' || !user.isPlatformAdmin) {
      throw new ForbiddenException('Accès réservé aux administrateurs de la plateforme');
    }
    req.user.isPlatformAdmin = true;
    return true;
  }
}
