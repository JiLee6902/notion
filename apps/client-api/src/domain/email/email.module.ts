import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { i18nConfig } from '@watch/common/config/i18n/i18n.config';
import {
  I18nModule,
  HeaderResolver,
  QueryResolver,
  AcceptLanguageResolver,
} from 'nestjs-i18n';
import { EmailService } from './service/email.service';
import { TemplateEngineService } from './service/template-engine.service';
import { MailConfig } from '@watch/common/config/mail/nodemailer.config';

@Module({
  imports: [
    ConfigModule,
    I18nModule.forRoot({
      ...i18nConfig,
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        { use: HeaderResolver, options: ['x-lang'] },
        new AcceptLanguageResolver(),
      ],
    }),
  ],
  providers: [EmailService, TemplateEngineService, MailConfig],
  exports: [EmailService],
})
export class EmailModule {}
