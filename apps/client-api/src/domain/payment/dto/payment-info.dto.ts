import { ApiProperty } from '@nestjs/swagger';
import { PortOnePaymentInfo } from '@watch/database/entities/portone-payment-info.entity';

/**
 * DTO for payment information response
 */
export class PortOnePaymentInfoDto {
  @ApiProperty({
    description: 'PortOne unique ID for the payment',
    example: 'imp_103195014034',
  })
  impUid: string;

  @ApiProperty({
    description: 'Merchant-defined unique ID for the order',
    example: 'ORD-PRF-202508-73818',
  })
  merchantUid: string;

  @ApiProperty({
    description: 'Payment amount',
    example: 10000,
  })
  amount: number;

  @ApiProperty({
    description: 'Currency code',
    example: 'KRW',
  })
  currency: string;

  @ApiProperty({
    description: 'Payment status',
    example: 'paid',
  })
  status: string;

  @ApiProperty({
    description: 'Payment method',
    example: 'card',
  })
  payMethod: string;

  @ApiProperty({
    description: 'Payment timestamp (Unix timestamp)',
  })
  paidAt?: number | null;

  @ApiProperty({
    description: 'Failed timestamp (Unix timestamp)',
    required: false,
  })
  failedAt?: number;

  @ApiProperty({
    description: 'Cancelled timestamp (Unix timestamp)',
    required: false,
  })
  cancelledAt?: number;

  @ApiProperty({
    description: 'Started timestamp (Unix timestamp)',
    required: false,
  })
  startedAt?: number;

  @ApiProperty({
    description: 'Payment gateway provider',
    example: 'welcome',
  })
  pgProvider: string;

  @ApiProperty({
    description: 'Payment gateway ID',
    example: 'welcometst',
    required: false,
  })
  pgId?: string;

  @ApiProperty({
    description: 'Payment gateway transaction ID',
    example: 'WPCStdCARDwelcometst20250804174712551623',
  })
  pgTid: string;

  @ApiProperty({
    description: 'Payment name',
    example: '1',
    required: false,
  })
  name?: string;

  @ApiProperty({
    description: 'Apply number',
    example: '27632568',
    required: false,
  })
  applyNum?: string;

  @ApiProperty({
    description: 'Card name',
    example: '해외비자카드',
  })
  cardName: string;

  @ApiProperty({
    description: 'Masked card number',
    example: '41111111****111*',
  })
  cardNumber: string;

  @ApiProperty({
    description: 'Card quota',
    example: 0,
    required: false,
  })
  cardQuota?: number;

  @ApiProperty({
    description: 'Card type',
    example: null,
    required: false,
  })
  cardType?: string;

  @ApiProperty({
    description: 'Card code',
    example: 10005,
    required: false,
  })
  cardCode?: number;

  @ApiProperty({
    description: 'Card issuer code',
    example: null,
    required: false,
  })
  cardIssuerCode?: string;

  @ApiProperty({
    description: 'Card issuer name',
    example: '알 수 없음',
    required: false,
  })
  cardIssuerName?: string;

  @ApiProperty({
    description: 'Card publisher code',
    example: null,
    required: false,
  })
  cardPublisherCode?: string;

  @ApiProperty({
    description: 'Card publisher name',
    example: '알 수 없음',
    required: false,
  })
  cardPublisherName?: string;

  @ApiProperty({
    description: 'Buyer name',
    example: 'Dayton Ullrich',
  })
  buyerName: string;

  @ApiProperty({
    description: 'Buyer email',
    example: 'Ottilie.Heller@gmail.com',
  })
  buyerEmail: string;

  @ApiProperty({
    description: 'Buyer phone number',
    example: '882634843',
  })
  buyerTel: string;

  @ApiProperty({
    description: 'Buyer address',
    example: '',
    required: false,
  })
  buyerAddr?: string;

  @ApiProperty({
    description: 'Buyer postcode',
    example: null,
    required: false,
  })
  buyerPostcode?: string;

  @ApiProperty({
    description: 'Virtual bank code',
    example: null,
    required: false,
  })
  vbankCode?: string;

  @ApiProperty({
    description: 'Virtual bank name',
    example: null,
    required: false,
  })
  vbankName?: string;

  @ApiProperty({
    description: 'Virtual bank number',
    example: null,
    required: false,
  })
  vbankNum?: string;

  @ApiProperty({
    description: 'Virtual bank holder',
    example: null,
    required: false,
  })
  vbankHolder?: string;

  @ApiProperty({
    description: 'Virtual bank date',
    example: 0,
    required: false,
  })
  vbankDate?: number;

  @ApiProperty({
    description: 'Virtual bank issued at',
    example: 0,
    required: false,
  })
  vbankIssuedAt?: number;

  @ApiProperty({
    description: 'Bank code',
    example: null,
    required: false,
  })
  bankCode?: string;

  @ApiProperty({
    description: 'Bank name',
    example: null,
    required: false,
  })
  bankName?: string;

  @ApiProperty({
    description: 'Receipt URL',
    example:
      'https://twbiz.paywelcome.co.kr/mCmReceipt_head.jsp?noTid=WPCStdCARDwelcometst20250804174712551623&noMethod=1',
  })
  receiptUrl: string;

  @ApiProperty({
    description: 'Cancellation amount',
    example: 0,
  })
  cancelAmount: number;

  @ApiProperty({
    description: 'Cancellation reason',
    example: null,
  })
  cancelReason: string;

  @ApiProperty({
    description: 'Cancellation history',
    example: [],
  })
  cancelHistory: any[];

  @ApiProperty({
    description: 'Cancellation receipt URLs',
    example: [],
    required: false,
  })
  cancelReceiptUrls?: string[];

  @ApiProperty({
    description: 'Cash receipt issued',
    example: false,
    required: false,
  })
  cashReceiptIssued?: boolean;

  @ApiProperty({
    description: 'Channel',
    example: 'pc',
    required: false,
  })
  channel?: string;

  @ApiProperty({
    description: 'Custom data',
    example: null,
    required: false,
  })
  customData?: any;

  @ApiProperty({
    description: 'Customer UID',
    example: null,
    required: false,
  })
  customerUid?: string;

  @ApiProperty({
    description: 'Customer UID usage',
    example: null,
    required: false,
  })
  customerUidUsage?: string;

  @ApiProperty({
    description: 'Embedded PG provider',
    example: null,
    required: false,
  })
  embPgProvider?: string;

  @ApiProperty({
    description: 'Escrow',
    example: false,
    required: false,
  })
  escrow?: boolean;

  @ApiProperty({
    description: 'Fail reason',
    example: null,
    required: false,
  })
  failReason?: string;

  @ApiProperty({
    description: 'User agent',
    example:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36 Edg/138.0.0.0',
    required: false,
  })
  userAgent?: string;

  @ApiProperty({
    description: 'Raw payment data from PortOne API',
    example:
      '{"imp_uid":"imp_103195014034","merchant_uid":"ORD-PRF-202508-73818",...}',
    required: false,
  })
  rawData?: string;

  /**
   * Create a PortOnePaymentInfoDto from a PortOnePaymentInfo entity
   * @param entity PortOnePaymentInfo entity
   * @returns PortOnePaymentInfoDto
   */
  static fromEntity(entity: PortOnePaymentInfo): PortOnePaymentInfoDto {
    const dto = new PortOnePaymentInfoDto();

    // Required fields
    dto.impUid = entity.impUid;
    dto.merchantUid = entity.merchantUid;
    dto.amount = entity.amount;
    dto.currency = entity.currency;
    dto.status = entity.status;

    // Handle nullable fields with default values
    dto.payMethod = entity.payMethod ?? '';
    dto.paidAt = entity.paidAt ?? null; // Default to epoch if not set
    dto.pgProvider = entity.pgProvider ?? '';
    dto.pgTid = entity.pgTid ?? '';
    dto.cardName = entity.cardName ?? '';
    dto.cardNumber = entity.cardNumber ?? '';
    dto.buyerName = entity.buyerName ?? '';
    dto.buyerEmail = entity.buyerEmail ?? '';
    dto.buyerTel = entity.buyerTel ?? '';
    dto.receiptUrl = entity.receiptUrl ?? '';
    dto.cancelAmount = entity.cancelAmount ?? 0;
    dto.cancelReason = entity.cancelReason ?? '';
    dto.cancelHistory = entity.cancelHistory ?? [];

    // Optional fields
    dto.failedAt = entity.failedAt;
    dto.cancelledAt = entity.cancelledAt;
    dto.startedAt = entity.startedAt;
    dto.pgId = entity.pgId;
    dto.name = entity.name;
    dto.applyNum = entity.applyNum;
    dto.cardQuota = entity.cardQuota;
    dto.cardType = entity.cardType;
    dto.cardCode = entity.cardCode;
    dto.cardIssuerCode = entity.cardIssuerCode;
    dto.cardIssuerName = entity.cardIssuerName;
    dto.cardPublisherCode = entity.cardPublisherCode;
    dto.cardPublisherName = entity.cardPublisherName;
    dto.buyerAddr = entity.buyerAddr;
    dto.buyerPostcode = entity.buyerPostcode;
    dto.vbankCode = entity.vbankCode;
    dto.vbankName = entity.vbankName;
    dto.vbankNum = entity.vbankNum;
    dto.vbankHolder = entity.vbankHolder;
    dto.vbankDate = entity.vbankDate;
    dto.vbankIssuedAt = entity.vbankIssuedAt;
    dto.bankCode = entity.bankCode;
    dto.bankName = entity.bankName;
    dto.cancelReceiptUrls = entity.cancelReceiptUrls;
    dto.cashReceiptIssued = entity.cashReceiptIssued;
    dto.channel = entity.channel;
    dto.customData = entity.customData;
    dto.customerUid = entity.customerUid;
    dto.customerUidUsage = entity.customerUidUsage;
    dto.embPgProvider = entity.embPgProvider;
    dto.escrow = entity.escrow;
    dto.failReason = entity.failReason;
    dto.userAgent = entity.userAgent;
    dto.rawData = entity.rawData;

    return dto;
  }

  /**
   * Map PortOne API response to PortOnePaymentInfo entity
   * @param paymentData Payment data from PortOne API
   * @returns Partial PortOnePaymentInfo entity
   */
  static mapToPaymentInfoEntity(paymentData: any): Partial<PortOnePaymentInfo> {
    return {
      impUid: paymentData.impUid,
      merchantUid: paymentData.merchantUid,
      amount: paymentData.amount,
      cancelAmount: paymentData.cancelAmount,
      currency: paymentData.currency,
      status: paymentData.status,
      name: paymentData.name,
      payMethod: paymentData.payMethod,
      paidAt: paymentData.paidAt,
      failedAt: paymentData.failedAt,
      cancelledAt: paymentData.cancelledAt,
      startedAt: paymentData.startedAt,
      pgProvider: paymentData.pgProvider,
      pgId: paymentData.pgId,
      pgTid: paymentData.pgTid,
      applyNum: paymentData.applyNum,
      cardName: paymentData.cardName,
      cardNumber: paymentData.cardNumber,
      cardQuota: paymentData.cardQuota,
      cardType: paymentData.cardType,
      cardCode: paymentData.cardCode,
      cardIssuerCode: paymentData.cardIssuerCode,
      cardIssuerName: paymentData.cardIssuerName,
      cardPublisherCode: paymentData.cardPublisherCode,
      cardPublisherName: paymentData.cardPublisherName,
      buyerName: paymentData.buyerName,
      buyerEmail: paymentData.buyerEmail,
      buyerTel: paymentData.buyerTel,
      buyerAddr: paymentData.buyerAddr,
      buyerPostcode: paymentData.buyerPostcode,
      vbankCode: paymentData.vbankCode,
      vbankName: paymentData.vbankName,
      vbankNum: paymentData.vbankNum,
      vbankHolder: paymentData.vbankHolder,
      vbankDate: paymentData.vbankDate,
      vbankIssuedAt: paymentData.vbankIssuedAt,
      bankCode: paymentData.bankCode,
      bankName: paymentData.bankName,
      cancelReason: paymentData.cancelReason,
      cancelReceiptUrls: paymentData.cancelReceiptUrls,
      cancelHistory: paymentData.cancelHistory,
      receiptUrl: paymentData.receiptUrl,
      cashReceiptIssued: paymentData.cashReceiptIssued,
      channel: paymentData.channel,
      customData: paymentData.customData,
      customerUid: paymentData.customerUid,
      customerUidUsage: paymentData.customerUidUsage,
      escrow: paymentData.escrow,
      failReason: paymentData.failReason,
      userAgent: paymentData.userAgent,
      embPgProvider: paymentData.embPgProvider,
      // Store the complete API response as a JSON string
      rawData: JSON.stringify(paymentData),
    };
  }

  static fromRaw(paymentData: any): PortOnePaymentInfoDto {
    return {
      impUid: paymentData.impUid,
      merchantUid: paymentData.merchantUid,
      amount: paymentData.amount,
      cancelAmount: paymentData.cancelAmount,
      currency: paymentData.currency,
      status: paymentData.status,
      name: paymentData.name,
      payMethod: paymentData.payMethod,
      paidAt: paymentData.paidAt,
      failedAt: paymentData.failedAt,
      cancelledAt: paymentData.cancelledAt,
      startedAt: paymentData.startedAt,
      pgProvider: paymentData.pgProvider,
      pgId: paymentData.pgId,
      pgTid: paymentData.pgTid,
      applyNum: paymentData.applyNum,
      cardName: paymentData.cardName,
      cardNumber: paymentData.cardNumber,
      cardQuota: paymentData.cardQuota,
      cardType: paymentData.cardType,
      cardCode: paymentData.cardCode,
      cardIssuerCode: paymentData.cardIssuerCode,
      cardIssuerName: paymentData.cardIssuerName,
      cardPublisherCode: paymentData.cardPublisherCode,
      cardPublisherName: paymentData.cardPublisherName,
      buyerName: paymentData.buyerName,
      buyerEmail: paymentData.buyerEmail,
      buyerTel: paymentData.buyerTel,
      buyerAddr: paymentData.buyerAddr,
      buyerPostcode: paymentData.buyerPostcode,
      vbankCode: paymentData.vbankCode,
      vbankName: paymentData.vbankName,
      vbankNum: paymentData.vbankNum,
      vbankHolder: paymentData.vbankHolder,
      vbankDate: paymentData.vbankDate,
      vbankIssuedAt: paymentData.vbankIssuedAt,
      bankCode: paymentData.bankCode,
      bankName: paymentData.bankName,
      cancelReason: paymentData.cancelReason,
      cancelReceiptUrls: paymentData.cancelReceiptUrls,
      cancelHistory: paymentData.cancelHistory,
      receiptUrl: paymentData.receiptUrl,
      cashReceiptIssued: paymentData.cashReceiptIssued,
      channel: paymentData.channel,
      customData: paymentData.customData,
      customerUid: paymentData.customerUid,
      customerUidUsage: paymentData.customerUidUsage,
      escrow: paymentData.escrow,
      failReason: paymentData.failReason,
      userAgent: paymentData.userAgent,
      embPgProvider: paymentData.embPgProvider,
      // Store the complete API response as a JSON string
      rawData: JSON.stringify(paymentData),
    };
  }
}
