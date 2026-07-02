import { Contact } from '../../../contact/entities/contact.entity';
import { Campagn } from '../../../compagn/entities/compagn.entity';
import { Template } from '../../../templates/entities/templates.entity';
import { Role } from '../../roles/entities/role.entity';
export declare class User {
    id: string;
    name: string;
    email: string;
    password: string;
    roles: Role[];
    status: string;
    resetToken: string;
    resetTokenExpiry: Date;
    createdAt: Date;
    contacts: Contact[];
    campagns: Campagn[];
    templates: Template[];
    permission: any;
}
