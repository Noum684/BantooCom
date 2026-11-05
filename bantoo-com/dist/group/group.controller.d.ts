import { GroupService } from './group.service';
import { GroupEntity } from './entities/group.entity';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class GroupController {
    private groupService;
    constructor(groupService: GroupService);
    create(req: AuthReq, body: {
        name: string;
        description?: string;
    }): Promise<GroupEntity>;
    findAll(req: AuthReq): Promise<GroupEntity[]>;
    findOne(req: AuthReq, id: string): Promise<GroupEntity>;
    update(req: AuthReq, id: string, body: {
        name?: string;
        description?: string;
    }): Promise<GroupEntity>;
    remove(req: AuthReq, id: string): Promise<GroupEntity>;
    addContact(req: AuthReq, id: string, body: {
        contactId: string;
    }): Promise<import("../group-contact/entities/group-contact.entity").GroupContactEntity>;
    addContacts(id: string, body: {
        contactIds: string[];
    }, req: any): Promise<{
        added: number;
        total: number;
    }>;
    removeContact(req: AuthReq, id: string, contactId: string): Promise<import("../group-contact/entities/group-contact.entity").GroupContactEntity>;
}
export {};
