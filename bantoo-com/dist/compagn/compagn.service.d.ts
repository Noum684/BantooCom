import { Repository } from 'typeorm';
import { Campagn } from './entities/compagn.entity';
import { Message } from '../message/entities/message.entity';
import { Contact } from '../contact/entities/contact.entity';
import { GroupEntity } from '../group/entities/group.entity';
import { UpdateCampagnDto } from './dto/update-campagn.dto';
import { CommunicationService } from '../communication/communication.service';
import { BillingService } from '../billing/billing.service';
import { AuditService } from '../audit/audit.service';
export declare class CampagnsService {
    private campagnRepo;
    private messageRepo;
    private contactRepo;
    private groupRepo;
    private readonly billingService;
    private communicationService;
    private auditService;
    constructor(campagnRepo: Repository<Campagn>, messageRepo: Repository<Message>, contactRepo: Repository<Contact>, groupRepo: Repository<GroupEntity>, billingService: BillingService, communicationService: CommunicationService, auditService: AuditService);
    create(userId: string, dto: any): Promise<Campagn>;
    findAllByUser(userId: string): Promise<Campagn[]>;
    findOne(userId: string, id: string): Promise<Campagn>;
    update(userId: string, id: string, dto: UpdateCampagnDto): Promise<Campagn>;
    remove(userId: string, id: string): Promise<Campagn>;
    sendCampagn(userId: string, campagnId: string): Promise<{
        sent: number;
        failed: number;
        blocked: number;
        total: number;
        reachable: number;
        campagnId: string;
    }>;
}
