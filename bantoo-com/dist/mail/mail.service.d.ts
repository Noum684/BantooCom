export declare class MailService {
    private transporter;
    sendPasswordResetEmail(email: string, resetUrl: string): Promise<void>;
    sendEmail(to: string, subject: string, html: string): Promise<boolean>;
}
