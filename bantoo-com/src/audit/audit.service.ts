import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm";
import { AuditLog } from "./entities/audit.entity";
import { Repository } from "typeorm";

@Injectable()
export class AuditService {

  constructor(
    @InjectRepository(AuditLog)
    private auditRepo: Repository<AuditLog>,
  ) {}

  async log(userId: string, action: string, meta?: Record<string, any>, ip?: string) {
    try {
      const log = this.auditRepo.create({ userId, action, meta, ip });
      await this.auditRepo.save(log);
    } catch (e) {
      console.error('[AuditService] Failed to log:', action, (e as any)?.message);
    }
  }
  async getLogs(userId: string, limit = 50) {
    return this.auditRepo.find({
      where: { userId },
      order: {created:'DESC'},
      take: limit,
    });
  }

  async getAllLogs(filters?: { action?: string; from?: Date; to?: Date }, limit = 100) {
    const qb = this.auditRepo.createQueryBuilder('a').orderBy('a.created', 'DESC').take(limit);
    if (filters?.action) qb.andWhere('a.action ILike :action', { action: `%${filters.action}%` });
    if (filters?.from) qb.andWhere('a.created >= :from', { from: filters.from });
    if (filters?.to) qb.andWhere('a.𝚌𝚛𝚎𝚊𝚝𝚎𝚍𝙰𝚝 <= :to', { to: filters.to });
    return qb.getMany();
  }
}