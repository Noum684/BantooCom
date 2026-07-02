import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validationSchema } from './config/env.validation';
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

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT') || 5432),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize:true,
        logging: true,
      }),
    }),
    AuthModule,
    AdminModule,
    UserModule,
    ContactModule,
    CompagnModule,
    MessageModule,
    TemplatesModule,
    ProvidersModule,
    GroupModule,
    GroupContactModule,
    RoleModule,
    PermissionModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
