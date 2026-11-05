import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BillingService } from '../billing.service';

export const CREDITS_KEY = 'credits_channel';

/** Décorateur à utiliser sur les routes qui consomment des crédits */
export function RequireCredits(channel: 'sms' | 'whatsapp') {
  return (target: any, key: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(CREDITS_KEY, channel, descriptor.value);
    return descriptor;
  };
}

@Injectable()
export class CreditsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private billingService: BillingService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const channel = Reflect.getMetadata(CREDITS_KEY, context.getHandler());
    if (!channel) return true; // Pas de restriction de crédits

    const request = context.switchToHttp().getRequest();
    const userId = request.user?.userId;
    if (!userId) return false;

    const hasCredits = await this.billingService.checkCreditsOnly(userId, channel);
    if (!hasCredits) {
      throw new ForbiddenException(
        `Crédits ${channel === 'sms' ? 'SMS' : 'WhatsApp'} insuffisants. Rechargez votre compte sur /billing.`
      );
    }
    return true;
  }
}
