import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto } from '../dto/uptdate.dto';
export declare class UserService {
    private userRepo;
    constructor(userRepo: Repository<User>);
    findAll(): Promise<User[]>;
    findOne(id: string): Promise<User>;
    update(id: string, dto: UpdateUserDto): Promise<User>;
    remove(id: string): Promise<User>;
}
