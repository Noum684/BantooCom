import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './auth/user/user.module';
import { ContactModule } from './contact/contact.module';
import { CompagnModule } from './compagn/compagn.module';
import { MessageModule } from './message/message.module';
import { TemplatesModule } from './templates/templates.module';
import { ProvidersModule } from './providers/providers.module';
import { GroupModule } from './group/group.module';
import { GroupContactModule } from './group-contact/group-contact.module';
import { RoleModule } from './auth/roles/role.module';
import { PermissionModule } from './auth/permissions/permission.module';
import { AdminModule } from './auth/admin/admin.module';
import { SettingsModule } from './settings/settings.module';
import { RolesModule } from './roles/roles.module';
import { CommunicationModule } from './communication/communication.module';
import { BillingModule } from './billing/billing.module';
import { AuditModule } from './audit/audit.module';
import { MailModule } from './mail/mail.module';
import { CompanyModule } from './company/company.module';
import { LegalModule } from './legal/legal.module';
import { TicketingModule } from './ticketing/ticketing.module';
import { TransactionsModule } from './transactions/transactions.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        if (databaseUrl) {
          return {
            type: 'postgres',
            url: databaseUrl,
            // Certificat vérifié si DB_SSL_STRICT=true (recommandé dès que l'hébergeur fournit un certificat valide).
            ssl: { rejectUnauthorized: config.get<string>('DB_SSL_STRICT') === 'true' },
            autoLoadEntities: true,
            // DB_SYNCHRONIZE=false en production, avec des migrations : synchronize peut modifier/supprimer des colonnes.
            synchronize: config.get<string>('DB_SYNCHRONIZE') !== 'false',
          };
        }
        return {
          type: 'postgres',
          host: config.get('DB_HOST'),
          port: Number(config.get('DB_PORT') || 5432),
          username: config.get('DB_USERNAME'),
          password: config.get('DB_PASSWORD'),
          database: config.get('DB_NAME'),
          autoLoadEntities: true,
          // DB_SYNCHRONIZE=false en production, avec des migrations : synchronize peut modifier/supprimer des colonnes.
          synchronize: config.get<string>('DB_SYNCHRONIZE') !== 'false',
        };
      },
    }),

    // Limite globale par IP (200 requêtes / minute) ; les routes sensibles ont des limites plus strictes.
    // THROTTLE_LIMIT pour l'ajuster, THROTTLE_DISABLED=true pour la couper (tests uniquement).
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [{ ttl: 60_000, limit: Number(config.get('THROTTLE_LIMIT') ?? 200) }],
        skipIf: () => config.get('THROTTLE_DISABLED') === 'true',
      }),
    }),
    AuditModule,
    LegalModule,
    TicketingModule,
    TransactionsModule,

    // Auth
    AuthModule,
    UserModule,
    RoleModule,
    PermissionModule,
    AdminModule,
    MailModule,

    //  Métier 
    ContactModule, CompagnModule, MessageModule, TemplatesModule,
    GroupModule, GroupContactModule, CompanyModule,

    //  Services externes 
    CommunicationModule,

    //  Gestion plateforme 
    ProvidersModule, RolesModule, SettingsModule, BillingModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule { }
