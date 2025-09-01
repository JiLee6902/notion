import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorHandlerService, PortOneError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { PaymentMethodsProvider } from '../providers';
import { PortOneCallbackDto } from '@watch/portone/dto';
import { PaymentStatus } from '@watch/common';
import axios from 'axios';
import { Customer, Order } from '@watch/database';

/**
 * Service for integrating with the PortOne payment gateway
 * Based on the PortOne API documentation
 */
@Injectable()
export class PaymentLinkService {
  private readonly secretKey: string;
  private readonly apiKey: string;
  private readonly apiUrl: string;
  private readonly appUrl: string;
  private readonly PAYMENT_HOOK_API: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly paymentMethodsProvider: PaymentMethodsProvider,
  ) {
    this.logger.setContext(PaymentLinkService.name);
    this.errorHandlerService.setContext(PaymentLinkService.name);

    // Initialize configuration
    this.secretKey = this.configService.get<string>('PORTONE_SECRET_KEY', '');
    this.apiKey = this.configService.get<string>('PORTONE_API_KEY', '');
    this.apiUrl = this.configService.get<string>(
      'PORTONE_API_URL',
      'https://api.iamport.co',
    );
    this.appUrl = this.configService.get<string>(
      'APP_URL',
      'http://localhost:3000',
    );
    this.PAYMENT_HOOK_API = this.configService.get<string>(
      'PAYMENT_HOOK_API',
      'api/payment/portone/callback',
    );

    // Validate configuration
    if (!this.secretKey) {
      this.logger.warn(
        'PORTONE_SECRET_KEY is not set. Signature verification will fail.',
      );
    }

    if (!this.apiKey) {
      this.logger.warn(
        'PORTONE_API_KEY is not set. Payment link generation will fail.',
      );
    }

    // Log initialization success
    this.logger.log('PortOneService initialized successfully');
  }

  /**
   * Create a JWT token for authentication with PortOne Korea API
   * @returns JWT token
   */
  async createJwtToken(): Promise<string> {
    const impKey = this.configService.get<string>('PORTONE_KOREA_API_KEY', '');
    const impSecret = this.configService.get<string>(
      'PORTONE_KOREA_API_SECRET',
      '',
    );

    if (!impKey || !impSecret) {
      this.logger.error(
        'Cannot create JWT token: PORTONE_KOREA_API_KEY or PORTONE_KOREA_API_SECRET is not set',
      );
      throw this.errorHandlerService.handleError(
        PortOneError.PORTONE_API_CONFIG_ERROR,
        new Error('PortOne Korea API key or secret key is not configured'),
        { impKeySet: !!impKey, impSecretSet: !!impSecret },
      );
    }

    try {
      this.logger.log('Creating JWT token for PortOne Korea API');

      const payload = {
        imp_key: impKey,
        imp_secret: impSecret,
      };

      const response = await axios.post(
        'https://api.iamport.kr/users/getToken',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.status !== 200 || !response.data.response?.access_token) {
        this.logger.error('Failed to create JWT token', {
          status: response.status,
          data: response.data,
        });
        throw this.errorHandlerService.handleError(
          PortOneError.PORTONE_JWT_TOKEN_ERROR,
          new Error('Failed to create JWT token'),
          { status: response.status, responseData: response.data },
        );
      }

      this.logger.log('JWT token created successfully');
      return response.data.response.access_token;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        PortOneError.PORTONE_JWT_TOKEN_ERROR,
        error,
        { apiUrl: 'https://api.iamport.kr/users/getToken' },
      );
    }
  }

  /**
   * Create a OnePort payment link using the supplements API
   * @param order The order details
   * @param customer The customer details
   * @param itemName The item name being purchased
   * @returns The shortened payment link and expiration date
   */
  async generatePaymentLink(
    order: Order,
    customer: Customer,
    itemName: string,
  ): Promise<{ paymentLink: string; expiresAt: Date }> {
    this.validateApiConfiguration();

    const expiresAt = this.calculateExpirationTime();

    try {
      const language = order.language || 'ko';

      // Create JWT token for authentication
      const token = await this.createJwtToken();

      // Get localized payment methods and title
      const paymentMethods =
        await this.paymentMethodsProvider.getLocalizedPaymentMethods(language);

      const paymentTitle =
        await this.paymentMethodsProvider.getPaymentTitle(language);

      // Build payment info object
      const paymentInfo = {
        title: paymentTitle,
        user_code: this.configService.get<string>(
          'ONEPORT_USER_CODE',
          'imp07836281',
        ),
        amount: order.total,
        merchant_uid: order.orderNumber,
        name: itemName,
        currency: order.totalCurrency || 'KRW',
        language: language,
        buyer_name: `${customer.familyName} ${customer.givenName}`,
        buyer_tel: customer.phone || '01012345678',
        buyer_email: customer.email,
        pay_methods: paymentMethods,
        notice_url: `${this.appUrl}/${this.PAYMENT_HOOK_API}`,
      };

      // Prepare the request payload
      const payload = {
        payment_info: JSON.stringify(paymentInfo),
        expired_at: Math.floor(expiresAt.getTime() / 1000), // Convert to Unix timestamp
      };

      this.logger.log('Creating OnePort payment link', {
        orderNumber: order.orderNumber,
        amount: order.total,
        expiresAt,
        paymentMethods: paymentMethods.map((method) => method.pay_method),
      });

      // Make the request to OnePort API
      const response = await axios.post(
        'https://api.iamport.co/api/supplements/v1/link/payment',
        payload,
        {
          headers: {
            'Content-Type': 'application/json;charset=UTF-8',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status !== 200 || !response.data.shortenedUrl) {
        this.logger.error('Failed to create OnePort payment link', {
          status: response.status,
          data: response.data,
        });
        throw this.errorHandlerService.handleError(
          PortOneError.PORTONE_PAYMENT_LINK_ERROR,
          new Error('Failed to create OnePort payment link'),
          { status: response.status, responseData: response.data },
        );
      }

      this.logger.log('OnePort payment link created successfully', {
        shortenedUrl: response.data.shortenedUrl,
        orderNumber: order.orderNumber,
      });

      return {
        paymentLink: response.data.shortenedUrl,
        expiresAt,
      };
    } catch (error) {
      this.logger.error('OnePort payment link creation failed', error);
      throw this.errorHandlerService.handleError(
        PortOneError.PORTONE_PAYMENT_LINK_ERROR,
        error,
        { orderNumber: order.orderNumber },
      );
    }
  }

  /**
   * Validate that API configuration is available
   * @throws Error if API key or secret key is not configured
   */
  private validateApiConfiguration(): void {
    if (!this.apiKey || !this.secretKey) {
      this.logger.error(
        'Cannot generate payment link: PORTONE_API_KEY or PORTONE_SECRET_KEY is not set',
      );
      throw this.errorHandlerService.handleError(
        PortOneError.PORTONE_API_CONFIG_ERROR,
        new Error('PortOne API key or secret key is not configured'),
        { apiKeySet: !!this.apiKey, secretKeySet: !!this.secretKey },
      );
    }
  }

  /**
   * Normalize items input to array format
   * @param items Single item or array of items
   * @returns Array of items
   */
  private normalizeItemsToArray(items: any | any[]): any[] {
    return Array.isArray(items) ? items : [items];
  }

  /**
   * Calculate expiration time (24 hours from now)
   * @returns Expiration date
   */
  private calculateExpirationTime(): Date {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);
    return expiresAt;
  }
}
