import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorHandlerService, PortOneError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { PaymentMethodsProvider } from '../providers';
import axios from 'axios';

/**
 * Service for integrating with the PortOne payment gateway
 * Based on the PortOne API documentation
 */
@Injectable()
export class TokenService {
  private readonly secretKey: string;
  private readonly apiKey: string;
  private readonly apiUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(TokenService.name);
    this.errorHandlerService.setContext(TokenService.name);

    // Initialize configuration
    this.secretKey = this.configService.get<string>('PORTONE_SECRET_KEY', '');
    this.apiKey = this.configService.get<string>('PORTONE_API_KEY', '');
    this.apiUrl = this.configService.get<string>(
      'PORTONE_API_URL',
      'https://api.iamport.co',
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
}
