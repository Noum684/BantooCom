import { GroupContactService } from './group-contact.service';
export declare class GroupContactController {
    private groupContactService;
    constructor(groupContactService: GroupContactService);
    addContactToGroup(body: {
        groupId: string;
        contactId: string;
    }): Promise<import("./entities/group-contact.entity").GroupContactEntity>;
    findAll(): Promise<import("./entities/group-contact.entity").GroupContactEntity[]>;
}
