import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
    private transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_APP_PASSWORD,
        },
    });

    async sendPasswordResetEmail(email: string, resetUrl: string) {
        try {
            await this.transporter.sendMail({
                from: `"Bantoo" <${process.env.MAIL_USER}>`,
                to: email,
                subject: 'Réinitialisation de votre mot de passe',
                text: `Bonjour,

Vous avez demandé à réinitialiser votre mot de passe Bantoo.

Cliquez sur ce lien pour choisir un nouveau mot de passe :
${resetUrl}

Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.

Ce lien est temporaire et ne doit pas être partagé.`,
                html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto">
            <h2>Réinitialisation de votre mot de passe</h2>
            <p>Bonjour,</p>
            <p>Vous avez demandé à réinitialiser votre mot de passe Bantoo.</p>
            <p>
              <a href="${resetUrl}"
                 style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:6px">
                Réinitialiser mon mot de passe
              </a>
            </p>
            <p>Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :</p>
            <p>${resetUrl}</p>
            <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet e-mail.</p>
          </div>
        `,
            });
        } catch (error) {
            console.error('Échec de l’envoi de l’e-mail de réinitialisation.');
            throw new InternalServerErrorException(
                "Impossible d'envoyer l'e-mail pour le moment.",
            );
        }
    }

    /** Envoi générique, sans jamais lever d'erreur (renvoie false en cas d'échec). */
    async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
        try {
            await this.transporter.sendMail({
                from: `"Bantoo" <${process.env.MAIL_USER}>`,
                to,
                subject,
                html,
            });
            return true;
        } catch {
            console.error("Échec de l'envoi de l'e-mail.");
            return false;
        }
    }
}
