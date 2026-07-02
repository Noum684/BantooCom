import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-conact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
type AuthReq = Request & {
    user: {
        userId: string;
    };
};
export declare class ContactController {
    private contactService;
    constructor(contactService: ContactService);
    create(req: AuthReq, body: CreateContactDto): Promise<import("./entities/contact.entity").Contact>;
    findAll(req: AuthReq): Promise<import("./entities/contact.entity").Contact[]>;
    findOne(req: AuthReq, id: string): Promise<import("./entities/contact.entity").Contact>;
    update(req: AuthReq, id: string, dto: UpdateContactDto): Promise<import("./entities/contact.entity").Contact>;
    remove(req: AuthReq, id: string): Promise<import("./entities/contact.entity").Contact>;
}
export {};
