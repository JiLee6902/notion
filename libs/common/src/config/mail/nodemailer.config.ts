import { Injectable, OnModuleInit } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailConfig implements OnModuleInit {
  private transporter: nodemailer.Transporter; // tự quản lý, không inject

  constructor(private readonly logger: AppLoggerService) {
    this.logger.setContext(MailConfig.name);
    this.logger.log(`${MailConfig.name} initialized`);
  }

  async onModuleInit() {
    await this.createTransporter();
  }

  private async createTransporter(): Promise<void> {
    this.transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
    });

    try {
      await this.transporter.verify();
      this.logger.log('Mail transporter verified successfully');
    } catch (error) {
      this.logger.error('Mail transporter verification failed:', error);
      throw error;
    }
  }

  getTransporter(): nodemailer.Transporter {
    return this.transporter;
  }

  getDefaultFrom(): string {
    return `'Hitek' <noreply@hitek.com>`;
  }
}
