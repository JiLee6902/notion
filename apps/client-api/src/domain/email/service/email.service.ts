import { Injectable } from '@nestjs/common';
import { MailConfig } from '@watch/common/config/mail/nodemailer.config';
import { AppLoggerService } from '@watch/logger';
import { I18nService } from 'nestjs-i18n';
import { SendEmailDto } from '../dto/email.dto';
import { TemplateEngineService } from './template-engine.service';

@Injectable()
export class EmailService {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly i18n: I18nService,
    private readonly mailConfig: MailConfig,
    private readonly templateEngine: TemplateEngineService,
  ) {
    this.logger.setContext(EmailService.name);
    this.logger.log(`${EmailService.name} initialized`);
  }

  async sendEmail(dto: SendEmailDto): Promise<void> {
    try {
      const companyName = await this.i18n.translate(
        'email.common.companyName',
        { lang: dto.language },
      );

      const variables = {
        ...dto.variables,
        companyName,
      };

      const { subject, html } = await this.templateEngine.generateEmailContent(
        dto.template,
        variables,
        dto.language,
      );

      const mailOptions = {
        from: this.mailConfig.getDefaultFrom(),
        to: dto.to,
        subject,
        html,
        headers: {
          'X-Email-Template': dto.template,
          'X-Email-Language': dto.language,
          'X-Mailer': 'Hitek-Email-Service',
        },
      };

      await this.mailConfig.getTransporter().sendMail(mailOptions);

      this.logger.log(
        `Email sent successfully to ${dto.to} | Template: ${dto.template} | Language: ${dto.language} `,
      );
    } catch (error) {
      this.logger.error(
        `Email sending failed to ${dto.to} | Template: ${dto.template}`,
        error.stack,
      );
      throw error;
    }
  }
}
