import { AuditLog } from "./entities/audit.entity";
import { Repository } from "typeorm";
export declare class AuditService {
    private auditRepo;
    constructor(auditRepo: Repository<AuditLog>);
    log(userId: string, action: string, meta?: Record<string, any>, ip?: string): Promise<void>;
    getLogs(userId: string, limit?: number): Promise<AuditLog[]>;
    getAllLogs(filters?: {
        action?: string;
        from?: Date;
        to?: Date;
    }, limit?: number): Promise<AuditLog[]>;
}
