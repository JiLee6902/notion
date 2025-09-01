import { MailerModule } from '@nestjs-modules/mailer';
import { PugAdapter } from '@nestjs-modules/mailer/dist/adapters/pug.adapter';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from '@watch/database';
import { KafkaConfigService } from '@watch/kafka-core';
import { LoggerModule } from '@watch/logger';
import { RedisModule } from '@watch/redis';
import * as path from 'path';
import { NotificationListener } from './listener/mail.listener';
import { CustomerRepository } from './repository/customer.repository';
import { MailService } from './service';
@Module({
  imports: [
    RedisModule,
    ConfigModule,
    LoggerModule,
    TypeOrmModule.forFeature([Customer]),
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.get<string>('SMTP_HOST'),
          port: configService.get<number>('SMTP_PORT'),
          secure: configService.get<string>('SMTP_SECURE', 'false') === 'true',
          auth: {
            user: configService.get<string>('SMTP_USER'),
            pass: configService.get<string>('SMTP_PASS'),
          },
          tls: {
            rejectUnauthorized: false,
          },
        },
        defaults: {
          from: configService.get<string>('FROM'),
        },
        template: {
          dir: path.join(__dirname, '..', '..', '..', '..', '..', 'templates'),
          adapter: new PugAdapter(),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [
    NotificationListener,
    KafkaConfigService,
    MailService,
    CustomerRepository,
  ],
  exports: [],
})
export class MailModule {}
