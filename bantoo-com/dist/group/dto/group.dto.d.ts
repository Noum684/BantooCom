export declare const MAX_CONTACTS_PER_CALL = 5000;
export declare class CreateGroupDto {
    name: string;
    description?: string;
    contactIds?: string[];
}
export declare class UpdateGroupDto {
    name?: string;
    description?: string;
}
export declare class AddContactDto {
    contactId: string;
}
export declare class AddContactsDto {
    contactIds: string[];
}
