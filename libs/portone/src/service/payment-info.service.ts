import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, PortOneError } from '@watch/error';
import axios from 'axios';

/**
 * Interface for payment information response
 */
export interface PortOnePaymentInfo {
  impUid: string;
  merchantUid: string;
  status: string;
  amount: number;
  currency: string;
  method: string;
  paidAt?: Date;
  failedAt?: Date;
  cancelledAt?: Date;
  buyerName?: string;
  buyerEmail?: string;
  buyerTel?: string;
  buyerAddr?: string;
  buyerPostcode?: string;
  receiptUrl?: string;
  name?: string;
  applyNum?: string;
  bankCode?: string;
  bankName?: string;
  cardCode?: number;
  cardName?: string;
  cardNumber?: string;
  cardQuota?: number;
  cardType?: string;
  cardIssuerCode?: string;
  cardIssuerName?: string;
  cardPublisherCode?: string;
  cardPublisherName?: string;
  channel?: string;
  customData?: any;
  customerUid?: string;
  customerUidUsage?: string;
  cancelAmount?: number;
  cancelHistory?: any[];
  cancelReason?: string;
  cancelReceiptUrls?: string[];
  cashReceiptIssued?: boolean;
  embPgProvider?: string;
  escrow?: boolean;
  failReason?: string;
  pgId?: string;
  pgProvider?: string;
  pgTid?: string;
  startedAt?: number;
  userAgent?: string;
  vbankCode?: string;
  vbankDate?: number;
  vbankHolder?: string;
  vbankIssuedAt?: number;
  vbankName?: string;
  vbankNum?: string;
  rawData: any;
}

/**
 * Service for retrieving payment information from PortOne
 */
@Injectable()
export class PaymentInfoService {
  private readonly apiKey: string;
  private readonly secretKey: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PaymentInfoService.name);
    this.errorHandlerService.setContext(PaymentInfoService.name);

    // Initialize API key and secret key from configuration
    this.apiKey = this.configService.get<string>('PORTONE_KOREA_API_KEY', '');
    this.secretKey = this.configService.get<string>(
      'PORTONE_KOREA_API_SECRET',
      '',
    );

    if (!this.apiKey || !this.secretKey) {
      this.logger.warn(
        'PORTONE_KOREA_API_KEY or PORTONE_KOREA_API_SECRET is not set. Payment info retrieval will fail.',
      );
    }

    this.logger.log('PaymentInfoService initialized successfully');
  }

  /**
   * Get payment information by imp_uid
   * @param impUid The PortOne payment ID
   * @returns Payment information
   */
  async getPaymentByImpUid(impUid: string): Promise<PortOnePaymentInfo> {
    this.validateApiConfiguration();

    try {
      // Create JWT token for authentication
      const token = await this.createJwtToken();

      this.logger.log('Retrieving payment information', { impUid });

      // Make the request to PortOne API
      const response = await axios.get(
        `https://api.iamport.kr/payments/${impUid}`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status !== 200 || !response.data.response) {
        this.logger.error('Failed to retrieve payment information', {
          status: response.status,
          data: response.data,
        });
        throw this.errorHandlerService.handleError(
          PortOneError.PAYMENT_INFO_ERROR,
          new Error('Failed to retrieve payment information'),
          { status: response.status, responseData: response.data },
        );
      }

      const paymentData = response.data.response;
      this.logger.log('Payment information retrieved successfully', {
        impUid,
        merchantUid: paymentData.merchant_uid,
        status: paymentData.status,
      });

      return this.normalizePaymentInfo(paymentData);
    } catch (error) {
      this.logger.error('Payment information retrieval failed', error);
      throw this.errorHandlerService.handleError(
        PortOneError.PAYMENT_INFO_ERROR,
        error,
        { impUid },
      );
    }
  }

  /**
   * Create a JWT token for authentication with PortOne API
   * @returns JWT token
   */
  private async createJwtToken(): Promise<string> {
    if (!this.apiKey || !this.secretKey) {
      this.logger.error(
        'Cannot create JWT token: PORTONE_KOREA_API_KEY or PORTONE_KOREA_API_SECRET is not set',
      );
      throw this.errorHandlerService.handleError(
        PortOneError.API_CONFIG_ERROR,
        new Error('PortOne Korea API key or secret key is not configured'),
        { apiKeySet: !!this.apiKey, secretKeySet: !!this.secretKey },
      );
    }

    try {
      this.logger.log('Creating JWT token for PortOne Korea API');

      const payload = {
        imp_key: this.apiKey,
        imp_secret: this.secretKey,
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
          PortOneError.JWT_TOKEN_ERROR,
          new Error('Failed to create JWT token'),
          { status: response.status, responseData: response.data },
        );
      }

      this.logger.log('JWT token created successfully');
      return response.data.response.access_token;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        PortOneError.JWT_TOKEN_ERROR,
        error,
        { apiUrl: 'https://api.iamport.kr/users/getToken' },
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
        'Cannot retrieve payment info: PORTONE_KOREA_API_KEY or PORTONE_KOREA_API_SECRET is not set',
      );
      throw this.errorHandlerService.handleError(
        PortOneError.API_CONFIG_ERROR,
        new Error('PortOne API key or secret key is not configured'),
        { apiKeySet: !!this.apiKey, secretKeySet: !!this.secretKey },
      );
    }
  }

  /**
   * Normalize payment information from PortOne API response
   * @param paymentData The payment data from PortOne API
   * @returns Normalized payment information
   */
  private normalizePaymentInfo(paymentData: any): PortOnePaymentInfo {
    return {
      impUid: paymentData.imp_uid,
      merchantUid: paymentData.merchant_uid,
      status: paymentData.status,
      amount: paymentData.amount,
      currency: paymentData.currency || 'KRW',
      method: paymentData.pay_method,
      paidAt: paymentData.paid_at,
      failedAt: paymentData.failed_at,
      cancelledAt: paymentData.cancelled_at,
      buyerName: paymentData.buyer_name,
      buyerEmail: paymentData.buyer_email,
      buyerTel: paymentData.buyer_tel,
      buyerAddr: paymentData.buyer_addr,
      buyerPostcode: paymentData.buyer_postcode,
      receiptUrl: paymentData.receipt_url,
      name: paymentData.name,
      applyNum: paymentData.apply_num,
      bankCode: paymentData.bank_code,
      bankName: paymentData.bank_name,
      cardCode: paymentData.card_code,
      cardName: paymentData.card_name,
      cardNumber: paymentData.card_number,
      cardQuota: paymentData.card_quota,
      cardType: paymentData.card_type,
      cardIssuerCode: paymentData.card_issuer_code,
      cardIssuerName: paymentData.card_issuer_name,
      cardPublisherCode: paymentData.card_publisher_code,
      cardPublisherName: paymentData.card_publisher_name,
      channel: paymentData.channel,
      customData: paymentData.custom_data,
      customerUid: paymentData.customer_uid,
      customerUidUsage: paymentData.customer_uid_usage,
      cancelAmount: paymentData.cancel_amount,
      cancelHistory: paymentData.cancel_history,
      cancelReason: paymentData.cancel_reason,
      cancelReceiptUrls: paymentData.cancel_receipt_urls,
      cashReceiptIssued: paymentData.cash_receipt_issued,
      embPgProvider: paymentData.emb_pg_provider,
      escrow: paymentData.escrow,
      failReason: paymentData.fail_reason,
      pgId: paymentData.pg_id,
      pgProvider: paymentData.pg_provider,
      pgTid: paymentData.pg_tid,
      startedAt: paymentData.started_at,
      userAgent: paymentData.user_agent,
      vbankCode: paymentData.vbank_code,
      vbankDate: paymentData.vbank_date,
      vbankHolder: paymentData.vbank_holder,
      vbankIssuedAt: paymentData.vbank_issued_at,
      vbankName: paymentData.vbank_name,
      vbankNum: paymentData.vbank_num,
      rawData: paymentData,
    };
  }
}
