import { DataSource, Repository } from 'typeorm';
import { GroupEntity } from './entities/group.entity';
import { Contact } from '../contact/entities/contact.entity';
import { GroupContactEntity } from '../group-contact/entities/group-contact.entity';
import { CreateGroupDto, UpdateGroupDto } from './dto/group.dto';
export declare class GroupService {
    private groupRepository;
    private groupContactRepository;
    private contactRepository;
    private dataSource;
    constructor(groupRepository: Repository<GroupEntity>, groupContactRepository: Repository<GroupContactEntity>, contactRepository: Repository<Contact>, dataSource: DataSource);
    create(userId: string, dto: CreateGroupDto): Promise<{
        contactsAdded: number;
        contactsSkipped: number;
        id: string;
        user: import("../auth/user/entities/user.entity").User;
        name: string;
        description: string | null;
        createdAt: Date;
        groupContactEntities: GroupContactEntity[];
    }>;
    findAllByUser(userId: string): Promise<GroupEntity[]>;
    private owned;
    findOne(userId: string, id: string): Promise<GroupEntity>;
    update(userId: string, id: string, data: UpdateGroupDto): Promise<GroupEntity>;
    remove(userId: string, id: string): Promise<GroupEntity>;
    private attach;
    addContacts(userId: string, groupId: string, contactIds: string[]): Promise<{
        added: number;
        skipped: number;
        total: number;
    }>;
    addContact(userId: string, groupId: string, contactId: string): Promise<GroupContactEntity>;
    removeContact(userId: string, groupId: string, contactId: string): Promise<GroupContactEntity>;
}
