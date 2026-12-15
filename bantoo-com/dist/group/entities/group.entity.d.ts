import { User } from '../../auth/user/entities/user.entity';
import { GroupContactEntity } from '../../group-contact/entities/group-contact.entity';
export declare class GroupEntity {
    id: string;
    user: User;
    name: string;
    description: string | null;
    createdAt: Date;
    groupContactEntities: GroupContactEntity[];
}
