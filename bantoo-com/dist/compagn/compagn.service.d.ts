import { Repository } from 'typeorm';
import { Campagn } from './entities/compagn.entity';
import { Message } from '../message/entities/message.entity';
import { Contact } from '../contact/entities/contact.entity';
import { CreateCampagnDto } from './dto/create-campagn.dto';
import { UpdateCampagnDto } from './dto/update-campagn.dto';
import { GroupEntity } from '../group/entities/group.entity';
export declare class CampagnsService {
    private campagnRepo;
    private messageRepo;
    private contactRepo;
    private groupRepo;
    constructor(campagnRepo: Repository<Campagn>, messageRepo: Repository<Message>, contactRepo: Repository<Contact>, groupRepo: Repository<GroupEntity>);
    create(userId: string, dto: CreateCampagnDto): Promise<Campagn>;
    findAllByUser(userId: string): Promise<Campagn[]>;
    findOne(userId: string, id: string): Promise<Campagn>;
    update(userId: string, id: string, dto: UpdateCampagnDto): Promise<Campagn>;
    remove(userId: string, id: string): Promise<Campagn>;
    sendCampagn(userId: string, campagnId: string): Promise<{
        sent: number;
        campagnId: string;
        targetGroup: any;
    }>;
}
