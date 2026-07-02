import { Campagn } from '../../compagn/entities/compagn.entity';
import { Contact } from '../../contact/entities/contact.entity';
import { Provider } from '../../providers/entities/providers.entity';
export declare class Message {
    id: string;
    campagn: Campagn;
    contact: Contact;
    provider: Provider;
    phone: string;
    content: string;
    status: string;
    errorMessage: string;
    externalId: string;
    sentAt: Date;
    createdAt: Date;
}
