import { Message } from '../../message/entities/message.entity';
export declare class Provider {
    id: string;
    name: string;
    type: string;
    apiKey: string;
    apiSecret: string;
    messages: Message;
    config: string;
    isActive: boolean;
    isDefault: boolean;
    createdAt: Date;
}
