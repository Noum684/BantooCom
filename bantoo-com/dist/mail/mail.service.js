"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
let MailService = class MailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_APP_PASSWORD,
            },
        });
    }
    async sendPasswordResetEmail(email, resetUrl) {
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
        }
        catch (error) {
            console.error('Échec de l’envoi de l’e-mail de réinitialisation.');
            throw new common_1.InternalServerErrorException("Impossible d'envoyer l'e-mail pour le moment.");
        }
    }
    async sendEmail(to, subject, html) {
        try {
            await this.transporter.sendMail({
                from: `"Bantoo" <${process.env.MAIL_USER}>`,
                to,
                subject,
                html,
            });
            return true;
        }
        catch {
            console.error("Échec de l'envoi de l'e-mail.");
            return false;
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = __decorate([
    (0, common_1.Injectable)()
], MailService);
//# sourceMappingURL=mail.service.js.map