import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 8;

/** Limite les achats publics : 8 tentatives / 10 min / IP / route. (Derrière un proxy : app.set('trust proxy', 1).) */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private hits = new Map<string, number[]>();

  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const key = `${req.ip}:${req.route?.path ?? req.path}`;
    const now = Date.now();
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= MAX_HITS) {
      throw new HttpException('Trop de tentatives, réessayez dans quelques minutes', HttpStatus.TOO_MANY_REQUESTS);
    }
    recent.push(now);
    this.hits.set(key, recent);
    if (this.hits.size > 5000) {
      for (const [k, v] of this.hits) if (!v.some((t) => now - t < WINDOW_MS)) this.hits.delete(k);
    }
    return true;
  }
}
