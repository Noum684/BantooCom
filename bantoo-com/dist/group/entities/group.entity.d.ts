import { User } from '../../auth/user/entities/user.entity';
import { GroupContactEntity } from '../../group-contact/entities/group-contact.entity';
export declare class GroupEntity {
    id: string;
    user: User;
    name: string;
    createdAt: Date;
    groupContactEntities: GroupContactEntity[];
}
