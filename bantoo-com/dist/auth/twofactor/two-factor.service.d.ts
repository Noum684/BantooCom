import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { AuditService } from '../../audit/audit.service';
export declare class TwoFactorService {
    private users;
    private audit;
    constructor(users: Repository<User>, audit: AuditService);
    loadWithSecrets(userId: string): Promise<User | null>;
    private log;
    status(userId: string): Promise<{
        enabled: boolean;
        backupCodesLeft: number;
    }>;
    setup(userId: string): Promise<{
        secret: string;
        otpauthUrl: string;
    }>;
    enable(userId: string, code: string): Promise<{
        enabled: boolean;
        backupCodes: string[];
    }>;
    disable(userId: string, password: string, code: string): Promise<{
        enabled: boolean;
    }>;
    regenerateBackupCodes(userId: string, code: string): Promise<{
        backupCodes: string[];
    }>;
    verifyCode(user: User, rawCode: string): Promise<boolean>;
}
