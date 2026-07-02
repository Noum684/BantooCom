import { User } from '../../auth/user/entities/user.entity';
import { Template } from '../../templates/entities/templates.entity';
import { Message } from '../../message/entities/message.entity';
import { GroupEntity } from '../../group/entities/group.entity';
export declare class Campagn {
    id: string;
    name: string;
    type: string;
    message: string;
    status: string;
    scheduledAt: Date;
    user: User;
    template: Template;
    group: GroupEntity;
    messages: Message[];
    createdAt: Date;
}
