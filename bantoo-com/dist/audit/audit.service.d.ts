import { Repository } from 'typeorm';
import { AuditLog } from './entities/audit.entity';
export declare class AuditService {
    private auditRepo;
    constructor(auditRepo: Repository<AuditLog>);
    log(userId: string | null, action: string, meta?: Record<string, any>, ip?: string, userAgent?: string): Promise<void>;
    getLogs(userId: string, limit?: number): Promise<AuditLog[]>;
    getAllLogs(filters?: {
        action?: string;
        from?: Date;
        to?: Date;
    }, limit?: number): Promise<AuditLog[]>;
}
