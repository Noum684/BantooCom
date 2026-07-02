import { Repository } from 'typeorm';
import { User } from './user/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
export declare class AuthService {
    private userRepo;
    private jwtService;
    constructor(userRepo: Repository<User>, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        id: string;
        name: string;
        email: string;
        roles: import("./roles/entities/role.entity").Role[];
        status: string;
        resetToken: string;
        resetTokenExpiry: Date;
        createdAt: Date;
        contacts: import("../contact/entities/contact.entity").Contact[];
        campagns: import("../compagn/entities/compagn.entity").Campagn[];
        templates: import("../templates/entities/templates.entity").Template[];
        permission: any;
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: string;
            name: string;
            email: string;
            roles: import("./roles/entities/role.entity").Role[];
            status: string;
            resetToken: string;
            resetTokenExpiry: Date;
            createdAt: Date;
            contacts: import("../contact/entities/contact.entity").Contact[];
            campagns: import("../compagn/entities/compagn.entity").Campagn[];
            templates: import("../templates/entities/templates.entity").Template[];
            permission: any;
        };
    }>;
    findById(id: string): Promise<{
        id: string;
        name: string;
        email: string;
        roles: import("./roles/entities/role.entity").Role[];
        status: string;
        resetToken: string;
        resetTokenExpiry: Date;
        createdAt: Date;
        contacts: import("../contact/entities/contact.entity").Contact[];
        campagns: import("../compagn/entities/compagn.entity").Campagn[];
        templates: import("../templates/entities/templates.entity").Template[];
        permission: any;
    } | null>;
    forgotPassword(email: string): Promise<{
        message: string;
    }>;
    resetPassword(token: string, newPassword: string): Promise<{
        message: string;
    }>;
}
