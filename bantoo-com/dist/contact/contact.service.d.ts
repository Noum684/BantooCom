import { Contact } from './entities/contact.entity';
import { Repository } from 'typeorm';
import { CreateContactDto } from './dto/create-conact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
export declare class ContactService {
    private contactRepository;
    constructor(contactRepository: Repository<Contact>);
    create(userId: string, data: CreateContactDto): Promise<Contact>;
    findAllByUser(userId: string): Promise<Contact[]>;
    findOne(userId: string, id: string): Promise<Contact>;
    update(userId: string, id: string, data: UpdateContactDto): Promise<Contact>;
    remove(userId: string, id: string): Promise<Contact>;
}
