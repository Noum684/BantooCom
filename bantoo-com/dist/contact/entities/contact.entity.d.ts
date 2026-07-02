import { User } from '../../auth/user/entities/user.entity';
import { Message } from '../../message/entities/message.entity';
import { GroupContactEntity } from '../../group-contact/entities/group-contact.entity';
export declare class Contact {
    id: string;
    user: User;
    name: string;
    phone: string;
    email: string;
    status: string;
    createdAt: Date;
    messages: Message[];
    groupContacts: GroupContactEntity[];
}
