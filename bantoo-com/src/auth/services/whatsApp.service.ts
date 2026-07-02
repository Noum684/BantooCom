import { Injectable, ForbiddenException } from '@nestjs/common';

@Injectable()
export class WhatsAppService {
  async sendMessage(user: any, phone: string, message: string) {
    if (!user.permissions.includes('whatsapp.send')) {
      throw new ForbiddenException('Permission WhatsApp refusée');
    }

    return {
      status: 'sent',
      provider: 'mock-whatsapp',
      phone,
      message,
      date: new Date(),
    };
  }
}