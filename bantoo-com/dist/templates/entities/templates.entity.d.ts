import { User } from '../../auth/user/entities/user.entity';
import { Campagn } from '../../compagn/entities/compagn.entity';
export declare class Template {
    id: string;
    user: User;
    name: string;
    content: string;
    type: string;
    imageUrl: string;
    campagns: Campagn[];
    createdAt: Date;
}
