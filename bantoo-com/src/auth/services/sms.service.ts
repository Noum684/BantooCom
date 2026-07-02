import { Injectable, ForbiddenException } from '@nestjs/common';

@Injectable()
export class SmsService {
  async sendSms(user: any, phone: string, message: string) {
    if (!user.permissions.includes('sms.send')) {
      throw new ForbiddenException('Permission SMS refusée');
    }

    return {
      status: 'sent',
      provider: 'mock-sms',
      phone,
      message,
      date: new Date(),
    };
  }
}