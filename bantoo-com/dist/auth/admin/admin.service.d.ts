import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { Campagn } from '../../compagn/entities/compagn.entity';
import { Message } from '../../message/entities/message.entity';
import { Contact } from '../../contact/entities/contact.entity';
import { Template } from '../../templates/entities/templates.entity';
export declare class AdminService {
    private userRepo;
    private campagnRepo;
    private messageRepo;
    private contactRepo;
    private templateRepo;
    constructor(userRepo: Repository<User>, campagnRepo: Repository<Campagn>, messageRepo: Repository<Message>, contactRepo: Repository<Contact>, templateRepo: Repository<Template>);
    getStats(): Promise<{
        users: number;
        campagns: number;
        messages: number;
        contacts: number;
        templates: number;
        messagesSent: number;
        messagesPending: number;
        messagesFailed: number;
        campagnsSent: number;
        campagnsDraft: number;
        campagnsScheduled: number;
    }>;
    getUserStats(userId: string): Promise<{
        campagns: number;
        messages: number;
        contacts: number;
        templates: number;
        messagesSent: number;
        messagesPending: number;
        messagesFailed: number;
        campagnsSent: number;
        campagnsScheduled: number;
    }>;
}
