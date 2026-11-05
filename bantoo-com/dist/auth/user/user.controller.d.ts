import { UserService } from './user.service';
import { UpdateUserDto } from '../dto/uptdate.dto';
import { CreateMemberDto } from '../../company/dto/create-member.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    findAll(req: AuthReq): Promise<import("./user.service").UserView[]>;
    create(req: AuthReq, dto: CreateMemberDto): Promise<import("./user.service").UserView>;
    findOne(req: AuthReq, id: string): Promise<import("./user.service").UserView>;
    toggleStatus(req: AuthReq, id: string): Promise<import("./user.service").UserView>;
    update(req: AuthReq, id: string, dto: UpdateUserDto): Promise<import("./user.service").UserView>;
    remove(req: AuthReq, id: string): Promise<{
        message: string;
    }>;
}
export {};
