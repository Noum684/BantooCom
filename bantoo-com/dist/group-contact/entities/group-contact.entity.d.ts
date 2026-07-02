import { Contact } from '../../contact/entities/contact.entity';
import { GroupEntity } from '../../group/entities/group.entity';
export declare class GroupContactEntity {
    id: string;
    group: GroupEntity;
    contact: Contact;
}
