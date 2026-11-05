import { Repository } from 'typeorm';
import { GroupEntity } from './entities/group.entity';
import { Contact } from '../contact/entities/contact.entity';
import { GroupContactEntity } from '../group-contact/entities/group-contact.entity';
export declare class GroupService {
    private groupRepository;
    private groupContactRepository;
    private contactRepository;
    constructor(groupRepository: Repository<GroupEntity>, groupContactRepository: Repository<GroupContactEntity>, contactRepository: Repository<Contact>);
    create(userId: string, data: Partial<GroupEntity>): Promise<GroupEntity>;
    findAllByUser(userId: string): Promise<GroupEntity[]>;
    findOne(userId: string, id: string): Promise<GroupEntity>;
    update(userId: string, id: string, data: Partial<GroupEntity>): Promise<GroupEntity>;
    remove(userId: string, id: string): Promise<GroupEntity>;
    addContacts(userId: string, groupId: string, contactIds: string[]): Promise<{
        added: number;
        total: number;
    }>;
    addContact(userId: string, groupId: string, contactId: string): Promise<GroupContactEntity>;
    removeContact(userId: string, groupId: string, contactId: string): Promise<GroupContactEntity>;
}
