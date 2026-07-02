import { Message } from './entities/message.entity';
import { Repository } from 'typeorm';
export declare class MessageService {
    private messageRepository;
    constructor(messageRepository: Repository<Message>);
    findAllByUser(userId: string): Promise<Message[]>;
    findOne(userId: string, id: string): Promise<Message>;
    remove(userId: string, id: string): Promise<Message>;
}
