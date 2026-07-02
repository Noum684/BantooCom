import { MessageService } from './message.service';
import { Message } from './entities/message.entity';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class MessageController {
    private messageService;
    constructor(messageService: MessageService);
    findAll(req: AuthReq): Promise<Message[]>;
    findOne(req: AuthReq, id: string): Promise<Message>;
    remove(req: AuthReq, id: string): Promise<Message>;
}
export {};
