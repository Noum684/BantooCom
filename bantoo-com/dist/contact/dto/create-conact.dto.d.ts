export type ConsentOrigin = 'import' | 'form' | 'api' | 'manual' | 'opt_in';
export declare class CreateContactDto {
    name: string;
    phone: string;
    email: string;
    hasConsent: boolean;
    consentOrigin?: ConsentOrigin;
    consentDate?: string;
    consentNote: string;
    optedOut?: boolean;
    optedOutAt?: string;
    optedOutReason?: string;
    customFields?: Record<string, unknown>;
    tags: string[];
}
