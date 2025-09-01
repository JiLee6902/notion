import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { PaymentLinkService } from '@watch/portone';
import {
  CustomerProfileRepository,
  CustomerRepository,
  OrderRepository,
  ProfileRepository,
} from '../repository';
import {
  BadRequestException,
  CustomerError,
  ErrorHandlerService,
  NotFoundException,
  OrderError,
  PaymentError,
  ProfileError,
} from '@watch/error';
import { DataSource, QueryRunner } from 'typeorm';
import {
  Customer,
  Order,
  OrderDetail,
  OrderDetailTranslation,
  OrderTranslation,
  Profile,
  ProfileTranslation,
} from '@watch/database';
import { Language, OrderStatus, OrderType, PaymentStatus } from '@watch/common';
import { ProfilePaymentRequestDto, ProfilePaymentResponseDto } from '../dto';

/**
 * Service for handling profile payments
 */
@Injectable()
export class ProfilePaymentService {
  constructor(
    private readonly paymentLinkService: PaymentLinkService,
    private readonly logger: AppLoggerService,
    private readonly profileRepository: ProfileRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly customerProfileRepository: CustomerProfileRepository,
    private readonly orderRepository: OrderRepository,
    private readonly dataSource: DataSource,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfilePaymentService.name);
    this.errorHandlerService.setContext(ProfilePaymentService.name);
  }

  /**
   * Initiate a payment for a profile purchase
   * @param customerId The ID of the customer making the purchase
   * @param request The request containing profile payment details
   * @returns Payment link and order details
   */
  async initiatePayment(
    customerId: string,
    request: ProfilePaymentRequestDto,
  ): Promise<ProfilePaymentResponseDto> {
    this.logger.log('Initiating profile payment', { customerId, request });

    // Create a query runner for transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Find the profile
      const profile = await this.findProfileById(
        request.profileId,
        queryRunner,
      );

      // Find the customer
      const customer = await this.findCustomerById(customerId, queryRunner);

      // Check if the customer has already purchased this profile
      await this.checkIfCustomerHasPurchasedProfile(
        customerId,
        request.profileId,
        queryRunner,
      );

      // Create an order with translations for all languages in the profile
      const order = await this.initOrder(
        customer,
        profile,
        request.language,
        queryRunner,
      );

      // Create an order detail for the profile
      const orderDetail = await this.createOrderDetailWithTranslations(
        order,
        profile,
        request.language,
        queryRunner,
      );

      const orderDetailTranslation =
        orderDetail.translations.find(
          (od) => od.language === request.language,
        ) || orderDetail.translations[0];

      // Generate a payment link
      const { paymentLink, expiresAt } =
        await this.paymentLinkService.generatePaymentLink(
          order,
          customer,
          orderDetailTranslation.itemName,
        );

      // Commit the transaction
      await queryRunner.commitTransaction();

      return ProfilePaymentResponseDto.create(
        paymentLink,
        order.orderNumber,
        expiresAt,
      );
    } catch (error) {
      // Rollback the transaction
      await queryRunner.rollbackTransaction();

      // If it's already a NotFoundException, rethrow it
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_CREATE_ORDER,
        error,
        { request },
      );
    } finally {
      // Release the query runner
      await queryRunner.release();
    }
  }

  /**
   * Generate an order number according to the format: ORD-{orderType}-{yearMonth}-{sequentialNumber}
   * @returns A formatted order number
   */
  private generateOrderNumber(): string {
    // Get current year and month in YYYYMM format
    const date = new Date();
    const yearMonth = `${date.getFullYear()}${String(
      date.getMonth() + 1,
    ).padStart(2, '0')}`;

    // Generate a random 6-digit number
    const randomNum = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');

    // Format: ORD-PRF-202308-123456
    return `ORD-PRF-${yearMonth}-${randomNum}`;
  }

  /**
   * Create an order with translations for all languages in the profile
   * @param customer The customer making the purchase
   * @param profile The profile being purchased
   * @param language The language for the order
   * @param queryRunner The query runner for transaction
   * @returns The created order with translations
   */
  private async initOrder(
    customer: Customer,
    profile: Profile,
    language: Language,
    queryRunner: QueryRunner,
  ): Promise<Order> {
    // Create a new order
    const order = new Order();
    order.orderNumber = this.generateOrderNumber();
    order.customer = customer;
    order.status = OrderStatus.INITIAL;
    order.paymentStatus = PaymentStatus.INITIAL;
    order.type = OrderType.CONTENT; // Set order type to CONTENT for Profile orders

    // Get profile translation for the selected language
    const profileTranslation = profile.translations.find(
      (pt) => pt.language === language,
    );

    if (!profileTranslation) {
      throw new NotFoundException(ProfileError.PROFILE_TRANSLATION_NOT_FOUND);
    }

    order.total = profileTranslation.price;
    order.totalCurrency = profileTranslation.priceCurrency;

    order.subTotal = profileTranslation.price;
    order.subTotalCurrency = profileTranslation.priceCurrency;

    order.language = language;

    // Save the order using repository
    const savedOrder = await this.orderRepository.saveOrder(order, queryRunner);

    // Create translations for all languages in the profile
    const translations = this.createOrderTranslations(
      profile.translations,
      savedOrder,
    );

    // Save the translations using repository
    savedOrder.translations = await this.orderRepository.saveOrderTranslations(
      translations,
      queryRunner,
    );

    return savedOrder;
  }

  /**
   * Find a customer by ID
   * @param customerId The customer ID
   * @param queryRunner The query runner for transaction
   * @returns The customer entity
   */
  private async findCustomerById(
    customerId: string,
    queryRunner: QueryRunner,
  ): Promise<Customer> {
    const customer = await this.customerRepository.findById(
      customerId,
      queryRunner,
    );

    if (!customer) {
      throw new NotFoundException(CustomerError.CUSTOMER_NOT_FOUND);
    }

    return customer;
  }

  /**
   * Find a profile by ID
   * @param profileId The profile ID
   * @param queryRunner The query runner for transaction
   * @returns The profile entity with translations
   */
  private async findProfileById(
    profileId: string,
    queryRunner: QueryRunner,
  ): Promise<Profile> {
    const profile = await this.profileRepository.findById(
      profileId,
      queryRunner,
    );

    if (!profile) {
      throw new NotFoundException(ProfileError.PROFILE_NOT_FOUND);
    }

    return profile;
  }

  /**
   * Create an order detail for a profile
   * @param order The order
   * @param profile The profile
   * @param language The language
   * @param quantity The quantity
   * @returns The created order detail
   */
  private async initOrderDetail(
    order: Order,
    profile: Profile,
    language: Language,
    quantity: number = 1,
  ): Promise<OrderDetail> {
    // Create a new order detail
    const orderDetail = new OrderDetail();
    orderDetail.order = order;
    orderDetail.profile = profile;
    orderDetail.quantity = quantity;

    // Get profile translation for the selected language
    const profileTranslation = profile.translations.find(
      (pt) => pt.language === language,
    );

    if (!profileTranslation) {
      throw new NotFoundException(ProfileError.PROFILE_TRANSLATION_NOT_FOUND);
    }

    orderDetail.itemPrice = profileTranslation.price;
    orderDetail.itemPriceCurrency = profileTranslation.priceCurrency;
    orderDetail.itemTotalPrice = profileTranslation.price * quantity;
    orderDetail.itemTotalPriceCurrency = profileTranslation.priceCurrency;

    // Set thumbnail URL if available
    if (profile.thumbnailUrl) {
      orderDetail.itemThumbnailUrl = [{ url: profile.thumbnailUrl }];
    }

    return orderDetail;
  }

  /**
   * Create order detail translations for a profile
   * @param profileTranslations The profile translations
   * @param orderDetail The order detail
   * @returns Array of order detail translations
   */
  private createOrderDetailTranslations(
    profileTranslations: ProfileTranslation[],
    orderDetail: OrderDetail,
  ): OrderDetailTranslation[] {
    return profileTranslations.map((t) => {
      const translation = new OrderDetailTranslation();
      translation.orderDetail = orderDetail;
      translation.language = t.language;
      translation.itemName = t.name;
      return translation;
    });
  }

  /**
   * Create order translations for a profile
   * @param profileTranslations The profile translations
   * @param order The order
   * @returns Array of order translations
   */
  private createOrderTranslations(
    profileTranslations: ProfileTranslation[],
    order: Order,
  ): OrderTranslation[] {
    if (!profileTranslations || profileTranslations.length === 0) {
      this.logger.warn(
        'No profile translations found for creating order translations',
        {
          orderId: order.id,
        },
      );
      return [];
    }

    return profileTranslations
      .filter((t) => {
        if (!t.language || !t.name) {
          this.logger.warn(
            'Invalid profile translation data for creating order translation',
            {
              orderId: order.id,
              profileTranslation: t,
            },
          );
          return false;
        }
        return true;
      })
      .map((t) => {
        const translation = new OrderTranslation();
        translation.order = order;
        translation.language = t.language;
        translation.orderName = t.name;
        return translation;
      });
  }

  /**
   * Create an order detail with translations for a profile
   * @param order The order
   * @param profile The profile with translations
   * @param language The language
   * @param queryRunner The query runner for transaction
   * @returns The created order detail with translations
   */
  private async createOrderDetailWithTranslations(
    order: Order,
    profile: Profile,
    language: Language,
    queryRunner: QueryRunner,
  ): Promise<OrderDetail> {
    // Create the order detail
    const orderDetail = await this.initOrderDetail(order, profile, language);

    // Save the order detail
    const savedOrderDetail = await queryRunner.manager.save(
      OrderDetail,
      orderDetail,
    );

    // Create translations for all languages in the profile
    const translations = this.createOrderDetailTranslations(
      profile.translations,
      savedOrderDetail,
    );

    // Save the translations
    savedOrderDetail.translations = await queryRunner.manager.save(
      OrderDetailTranslation,
      translations,
    );

    return savedOrderDetail;
  }

  /**
   * Check if a customer has already purchased a profile
   * @param customerId The customer ID
   * @param profileId The profile ID
   * @param queryRunner The query runner for transaction
   * @throws BadRequestException if the customer has already purchased the profile
   */
  private async checkIfCustomerHasPurchasedProfile(
    customerId: string,
    profileId: string,
    queryRunner: QueryRunner,
  ): Promise<void> {
    const customerProfile =
      await this.customerProfileRepository.existsByProfileIdAndCustomerId(
        profileId,
        customerId,
        queryRunner,
      );

    if (customerProfile) {
      throw new BadRequestException(PaymentError.PROFILE_ALREADY_PURCHASED);
    }
  }
}
