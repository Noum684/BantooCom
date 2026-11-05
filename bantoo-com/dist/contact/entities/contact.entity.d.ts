import { User } from '../../auth/user/entities/user.entity';
import { Message } from '../../message/entities/message.entity';
import { GroupContactEntity } from '../../group-contact/entities/group-contact.entity';
import { Company } from '../../company/entities/company.entity';
export type ConsentOrigin = 'import' | 'form' | 'api' | 'manual' | 'opt_in';
export declare class Contact {
    id: string;
    name: string;
    phone: string;
    email: string;
    status: string;
    messages: Message[];
    groupContacts: GroupContactEntity[];
    hasConsent: boolean;
    consentOrigin: string;
    consentDate: Date | null;
    consentNote: string;
    optedOut: boolean;
    optedOutAt: Date | null;
    optedOutReason: string | null;
    customFields: Record<string, any>;
    tags: string[];
    user: User;
    userId: string;
    company: Company | null;
    companyId: string | null;
    createdAt: Date;
    updateAt: Date;
}
