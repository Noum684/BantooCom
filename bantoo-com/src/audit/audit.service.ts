import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private auditRepo: Repository<AuditLog>,
  ) {}

  /** L'audit ne doit jamais faire échouer l'action qu'il trace : toute erreur est seulement journalisée. */
  async log(userId: string | null, action: string, meta?: Record<string, any>, ip?: string, userAgent?: string) {
    try {
      const log = this.auditRepo.create({
        userId: userId ?? undefined,
        action,
        meta,
        ip,
        userAgent: userAgent?.slice(0, 250),
      });
      await this.auditRepo.save(log);
    } catch (e) {
      console.error('[AuditService] Failed to log:', action, (e as any)?.message);
    }
  }

  async getLogs(userId: string, limit = 50) {
    return this.auditRepo.find({
      where: { userId },
      order: { created: 'DESC' },
      take: limit,
    });
  }

  async getAllLogs(filters?: { action?: string; from?: Date; to?: Date }, limit = 100) {
    const qb = this.auditRepo.createQueryBuilder('a').orderBy('a.created', 'DESC').take(limit);
    if (filters?.action) qb.andWhere('a.action ILIKE :action', { action: `%${filters.action}%` });
    if (filters?.from) qb.andWhere('a.created >= :from', { from: filters.from });
    // Avant : « a.createdAT » (caractères Unicode « machine à écrire » + mauvais nom de colonne) → erreur SQL.
    if (filters?.to) qb.andWhere('a.created <= :to', { to: filters.to });
    return qb.getMany();
  }
}
