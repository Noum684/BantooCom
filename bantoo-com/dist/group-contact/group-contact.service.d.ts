import { GroupContactEntity } from './entities/group-contact.entity';
import { Repository } from 'typeorm';
import { Contact } from '../contact/entities/contact.entity';
import { GroupEntity } from '../group/entities/group.entity';
export declare class GroupContactService {
    private groupContactRepository;
    private groupRepository;
    private contactRepository;
    constructor(groupContactRepository: Repository<GroupContactEntity>, groupRepository: Repository<GroupEntity>, contactRepository: Repository<Contact>);
    addContactToGroup(groupId: string, contactId: string): Promise<GroupContactEntity>;
    findAll(): Promise<GroupContactEntity[]>;
}
