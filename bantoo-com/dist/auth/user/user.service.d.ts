import { DataSource, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto } from '../dto/uptdate.dto';
import { CompanyMember, CompanyRole } from '../../company/entities/company-member.entity';
import { CreateMemberDto } from '../../company/dto/create-member.dto';
export interface UserView {
    id: string;
    name: string;
    email: string;
    status: string;
    createAt: Date;
    role: CompanyRole | null;
    isMe: boolean;
}
export declare class UserService {
    private userRepo;
    private memberRepo;
    private dataSource;
    constructor(userRepo: Repository<User>, memberRepo: Repository<CompanyMember>, dataSource: DataSource);
    private view;
    private membership;
    private requireAdmin;
    private loadTarget;
    findAll(meId: string): Promise<UserView[]>;
    findOne(meId: string, id: string): Promise<UserView>;
    create(meId: string, dto: CreateMemberDto): Promise<UserView>;
    update(meId: string, id: string, dto: UpdateUserDto): Promise<UserView>;
    toggleStatus(meId: string, id: string): Promise<UserView>;
    remove(meId: string, id: string): Promise<{
        message: string;
    }>;
}
