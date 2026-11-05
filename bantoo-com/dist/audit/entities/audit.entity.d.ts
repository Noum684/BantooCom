export declare class AuditLog {
    id: string;
    userId: string;
    action: string;
    meta: Record<string, any>;
    ip: string;
    userAgent: string;
    created: Date;
}
