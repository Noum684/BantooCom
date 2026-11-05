export declare class UserConsent {
    id: string;
    userId: string;
    version: string;
    terms: boolean;
    privacy: boolean;
    cookies: boolean;
    ip: string | null;
    userAgent: string | null;
    acceptedAt: Date;
}
