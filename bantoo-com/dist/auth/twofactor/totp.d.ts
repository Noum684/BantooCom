export declare function base32Encode(buf: Buffer): string;
export declare function base32Decode(input: string): Buffer;
export declare const generateTotpSecret: () => string;
export declare function hotp(secret: Buffer, counter: number, digits?: number): string;
export declare const totpAt: (secretB32: string, atMs?: number, digits?: number) => string;
export declare function matchTotpStep(secretB32: string, token: string, atMs?: number, window?: number): number | null;
export declare const otpauthUrl: (account: string, issuer: string, secret: string) => string;
