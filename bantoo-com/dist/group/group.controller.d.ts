import { Request } from 'express';
import { GroupService } from './group.service';
import { AddContactDto, AddContactsDto, CreateGroupDto, UpdateGroupDto } from './dto/group.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class GroupController {
    private groupService;
    constructor(groupService: GroupService);
    create(req: AuthReq, body: CreateGroupDto): Promise<{
        contactsAdded: number;
        contactsSkipped: number;
        id: string;
        user: import("../auth/user/entities/user.entity").User;
        name: string;
        description: string | null;
        createdAt: Date;
        groupContactEntities: import("../group-contact/entities/group-contact.entity").GroupContactEntity[];
    }>;
    findAll(req: AuthReq): Promise<import("./entities/group.entity").GroupEntity[]>;
    findOne(req: AuthReq, id: string): Promise<import("./entities/group.entity").GroupEntity>;
    update(req: AuthReq, id: string, body: UpdateGroupDto): Promise<import("./entities/group.entity").GroupEntity>;
    remove(req: AuthReq, id: string): Promise<import("./entities/group.entity").GroupEntity>;
    addContact(req: AuthReq, id: string, body: AddContactDto): Promise<import("../group-contact/entities/group-contact.entity").GroupContactEntity>;
    addContacts(req: AuthReq, id: string, body: AddContactsDto): Promise<{
        added: number;
        skipped: number;
        total: number;
    }>;
    removeContact(req: AuthReq, id: string, contactId: string): Promise<import("../group-contact/entities/group-contact.entity").GroupContactEntity>;
}
export {};
