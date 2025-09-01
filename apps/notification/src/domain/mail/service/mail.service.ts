import { ISendMailOptions, MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailType } from '@watch/common';
import { Notification } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { NotificationError } from '@watch/error/message/notification.message';
import { AppLoggerService } from '@watch/logger';
import type { SentMessageInfo } from 'nodemailer';
import { MailContextByTemplate, MailOptions, Template } from '../dto';
import { CustomerRepository } from '../repository/customer.repository';

@Injectable()
export class MailService {
  private from: string;
  private limitBulkSendMail: number;

  constructor(
    private readonly mailerService: MailerService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
    private readonly customerRepository: CustomerRepository,
  ) {
    this.from = this.configService.get<string>(
      'FROM',
      'hurumhorology <no-reply@hurumhorology.com>',
    );
    this.limitBulkSendMail = this.configService.get<number>(
      'LIMIT_BULK_SEND_MAIL',
      50,
    );
  }

  async sendMail<T extends Template>(
    opts: MailOptions<T>,
  ): Promise<SentMessageInfo> {
    const { to, subject, template, context, attachments } = opts;

    const sendMailParams: ISendMailOptions = {
      to,
      from: this.from,
      subject,
      template,
      context,
      attachments: attachments ?? [],
    };

    try {
      this.logger.debug('[MailService] Sending email', {
        to,
        subject,
        template,
        ...context,
      });
      const response = await this.mailerService.sendMail(sendMailParams);
      return response;
    } catch (error) {
      this.logger.error('[MailService] Send mail failed', { error });
      throw this.errorHandlerService.handleError(
        NotificationError.SEND_EMAIL_ERROR,
        error,
      );
    }
  }

  async sendWelcomeMail(
    to: string,
    payloadContext: MailContextByTemplate[MailType.WELCOME],
  ) {
    this.logger.log('[MailService] Sending welcome mail', {
      to,
      payloadContext,
    });
    return this.sendMail<MailType.WELCOME>({
      to: to,
      subject: 'Welcome to hurumhorology',
      template: MailType.WELCOME,
      context: payloadContext,
    });
  }

  async sendOtpMail(to: string, payloadContext: MailContextByTemplate['OTP']) {
    this.logger.log('[MailService] Sending welcome mail', {
      to,
      payloadContext,
    });
    return this.sendMail<'OTP'>({
      to: to,
      subject: 'Verification code',
      template: 'send-otp',
      context: payloadContext,
    });
  }

  async sendBatchMailFromNotifications(
    notification: Notification,
  ): Promise<void> {
    const {
      title,
      attachments,
      contentHtml,
      id: notificationId,
    } = notification;

    const batchSize = this.limitBulkSendMail;
    const ratePerSecond = this.configService.get<number>(
      'MAIL_RATE_PER_SECOND',
      10,
    );
    const intervalMs = Math.max(
      Math.floor(1000 / Math.max(ratePerSecond, 1)),
      50,
    );

    this.logger.log('[MailService] Start sending marketing emails', {
      notificationId,
      batchSize,
      ratePerSecond,
    });

    let page = 1;
    let totalSent = 0;

    while (true) {
      const recipients = await this.customerRepository.findCustomer(
        batchSize,
        page,
      );

      if (!recipients || recipients.length === 0) {
        this.logger.warn('[MailService] No more recipients', {
          notificationId,
          page,
        });
        break;
      }

      for (const recipient of recipients) {
        const to = recipient?.email?.trim();
        if (!to) continue;

        try {
          this.logger.log('[MailService] Sending to recipient', { to });
          await this.mailerService.sendMail({
            to,
            from: this.from,
            subject: title,
            template: 'marketing-wrapper', // không cần .pug
            context: {
              title,
              contentHtml,
              brandName: 'hurumhorology',
              logoUrl: 'https://admin.hurumhorology.com/images/logo-black.png',
              primaryColor: 'white',
              unsubscribeUrl: this.buildUnsubscribeUrl(recipient),
              preheaderText: 'Khuyến mãi mới dành riêng cho bạn',
            },
            attachments: attachments ?? [],
            headers: {
              'List-Unsubscribe': `<${this.buildUnsubscribeUrl(recipient)}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          });
          this.logger.log('[MailService] Send to recipient succeeded', { to });

          totalSent++;
          await this.sleep(intervalMs);
        } catch (err) {
          this.logger.error('[MailService] Send to recipient failed', {
            notificationId,
            to,
            err,
          });
        }
      }

      if (recipients.length < batchSize) break;
      page++;
    }

    this.logger.log('[MailService] Finished sending marketing emails', {
      notificationId,
      totalSent,
    });
  }

  private sleep(ms: number) {
    return new Promise((res) => setTimeout(res, ms));
  }

  private buildUnsubscribeUrl(recipient: { email?: string; id?: string }) {
    const base = this.configService.get<string>(
      'UNSUBSCRIBE_BASE_URL',
      'https://hurumhorology/unsubscribe',
    );
    const q = new URLSearchParams({
      email: recipient?.email ?? '',
      nid: String(recipient?.id ?? ''),
    });
    return `${base}?${q.toString()}`;
  }
}
