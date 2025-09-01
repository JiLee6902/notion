import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppLoggerService } from '@watch/logger';

/**
 * Interface for webhook validation
 */
export interface IWebhookValidator {
  /**
   * Validate that the request comes from an authorized IP
   * @param ip The client IP address
   * @returns boolean indicating if the IP is valid
   */
  validateIP(ip: string): boolean;
}

/**
 * Service for validating webhooks from PortOne payment provider
 */
@Injectable()
export class WebhookValidatorService implements IWebhookValidator {
  private readonly webhookSecret: string;
  private readonly allowedIPs: string[];

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(WebhookValidatorService.name);

    // Initialize webhook secret from configuration
    this.webhookSecret = this.configService.get<string>(
      'PORTONE_KOREA_WEBHOOK_SECRET',
      '',
    );

    if (!this.webhookSecret) {
      this.logger.warn(
        'PORTONE_KOREA_WEBHOOK_SECRET is not set. V2 webhook verification will fail.',
      );
    }

    // Initialize allowed IPs from configuration
    this.allowedIPs = this.configService.get<string[]>('PORTONE_ALLOWED_IPS', [
      '52.78.100.19',
      '52.78.48.223',
      '52.78.5.241',
    ]);

    this.logger.log('WebhookValidatorService initialized successfully');
  }

  /**
   * Validate that the request comes from an authorized IP
   * @param headers The client IP address
   * @returns boolean indicating if the IP is valid
   * @throws BadRequestException if the IP is not authorized
   */
  validateIP(headers: any): boolean {
    const clientIP = headers['x-forwarded-for'] || headers['x-real-ip'];
    if (!clientIP) {
      this.logger.error('Missing client IP address');
      throw new BadRequestException('Missing client IP address');
    }

    if (!this.allowedIPs.includes(clientIP)) {
      this.logger.error('Unauthorized IP attempted webhook access', {
        client_ip: clientIP,
        allowed_ips: this.allowedIPs,
      });
      throw new BadRequestException(`Unauthorized IP: ${clientIP}`);
    }

    return true;
  }
}
