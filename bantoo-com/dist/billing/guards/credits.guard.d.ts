import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BillingService } from '../billing.service';
export declare const CREDITS_KEY = "credits_channel";
export declare function RequireCredits(channel: 'sms' | 'whatsapp'): (target: any, key: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
export declare class CreditsGuard implements CanActivate {
    private reflector;
    private billingService;
    constructor(reflector: Reflector, billingService: BillingService);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
