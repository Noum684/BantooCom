export declare class BulkContactItemDto {
    name: string;
    phone: string;
    email?: string;
}
export declare class BulkImportContactsDto {
    contacts: BulkContactItemDto[];
}
