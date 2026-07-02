import { Message } from '../../message/entities/message.entity';
export declare class Provider {
    id: string;
    name: string;
    type: string;
    apiKey: string;
    isActive: boolean;
    messages: Message[];
    createdAt: Date;
}
