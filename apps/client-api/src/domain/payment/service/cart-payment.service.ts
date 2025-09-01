import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { PaymentLinkService } from '@watch/portone';
import {
  CustomerRepository,
  FrameRepository,
  OrderRepository,
  ProductRepository,
} from '../repository';
import {
  CustomerError,
  ErrorHandlerService,
  NotFoundException,
  OrderError,
  ProductError,
} from '@watch/error';
import { DataSource, QueryRunner } from 'typeorm';
import {
  Customer,
  Frame,
  Order,
  OrderCustomerContactInfo,
  OrderCustomerShippingInfo,
  OrderDetail,
  OrderDetailTranslation,
  OrderTranslation,
  Product,
  ProductTranslation,
} from '@watch/database';
import { Language, OrderStatus, OrderType, PaymentStatus } from '@watch/common';
import {
  CartCheckoutResponseDto,
  CartItemDto,
  CartPaymentRequestDto,
  PreviewOrderRequestDto,
  PreviewOrderResponseDto,
  ShippingCostBreakdownDto,
  ShippingFeeItemDto,
  ShippingRateResponseDto,
  ShippingServiceDto,
} from '../dto';
import { DHLExpressService } from '@watch/dhl-express';

/**
 * Service for handling cart payments
 */

// Warehouse/Pickup address constants
const PICKUP_ADDRESS = {
  countryCode: 'KR',
  postalCode: '06747',
  city: 'Seoul',
  addressLine1: '135-4 Yangjaecheon-ro, Seocho-gu',
  addressLine2: '3F, Room 302, Sol Building',
} as const;

@Injectable()
export class CartPaymentService {
  constructor(
    private readonly paymentLinkService: PaymentLinkService,
    private readonly logger: AppLoggerService,
    private readonly productRepository: ProductRepository,
    private readonly customerRepository: CustomerRepository,
    private readonly orderRepository: OrderRepository,
    private readonly dataSource: DataSource,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly dhlExpressService: DHLExpressService,
    private readonly frameRepository: FrameRepository,
  ) {
    this.logger.setContext(CartPaymentService.name);
    this.errorHandlerService.setContext(CartPaymentService.name);
  }

  /**
   * Initiate a payment for cart items
   * @param customerId The ID of the customer making the purchase
   * @param request The request containing cart payment details
   * @returns Payment link and order details
   */
  async initiatePayment(
    customerId: string,
    request: CartPaymentRequestDto,
  ): Promise<CartCheckoutResponseDto> {
    this.logger.log('Initiating cart payment', { customerId, request });

    // Create a query runner for transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Extract item IDs from cart
      const itemIds = request.items.map((item) => item.id);

      // Find all products
      const products = await this.findProductsByItemIds(itemIds, queryRunner);

      // Find the customer
      const customer = await this.findCustomerById(customerId, queryRunner);

      // Create an order with translations for all languages in the products
      const order = await this.initOrder(
        customer,
        products,
        request,
        queryRunner,
      );

      // Create order details for all cart items
      const orderDetails = await this.createOrderDetailsWithTranslations(
        order,
        products,
        request.items,
        request.language,
        queryRunner,
      );

      // Generate a payment link with cart description
      const itemCount = request.items.reduce(
        (sum, item) => sum + item.quantity,
        0,
      );
      const cartDescription = `Cart with ${itemCount} items`;

      const { paymentLink, expiresAt } =
        await this.paymentLinkService.generatePaymentLink(
          order,
          customer,
          cartDescription,
        );

      // Commit the transaction
      await queryRunner.commitTransaction();

      return CartCheckoutResponseDto.create(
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

    // Format: ORD-PRD-202408-123456
    return `ORD-PRD-${yearMonth}-${randomNum}`;
  }

  /**
   * Create an order with translations for all languages in the products
   * @param customer The customer making the purchase
   * @param products The products being purchased
   * @param cartPaymentRequest The cart payment request containing items and language
   * @param queryRunner The query runner for transaction
   * @returns The created order with translations
   */
  private async initOrder(
    customer: Customer,
    products: Product[],
    cartPaymentRequest: CartPaymentRequestDto,
    queryRunner: QueryRunner,
  ): Promise<Order> {
    // Create a new order
    const order = new Order();
    order.orderNumber = this.generateOrderNumber();
    order.customer = customer;
    order.status = OrderStatus.INITIAL;
    order.paymentStatus = PaymentStatus.INITIAL;
    order.type = OrderType.ITEM;

    // Calculate total price from all products
    let totalPrice = 0;
    let currency = 'USD'; // Default currency
    const items = cartPaymentRequest.items;
    const language = cartPaymentRequest.language || Language.EN;

    for (const item of items) {
      const product = products.find((p) => p.id === item.id);
      if (!product) continue;

      // Get product translation for the selected language
      const productTranslation =
        product.translations?.find((pt) => pt.language === language) ||
        product.translations?.[0]; // Fallback to first available translation

      if (productTranslation) {
        totalPrice += productTranslation.price * item.quantity;
        currency = productTranslation.priceCurrency; // Use currency from products
      }
    }

    // Set legacy fields for backward compatibility (from shipping info)
    order.deliveryAddress =
      cartPaymentRequest.customerShippingInfo.deliveryAddress;
    order.receiverName =
      `${cartPaymentRequest.customerShippingInfo.givenName} ${cartPaymentRequest.customerShippingInfo.familyName}`.trim();
    order.receiverPhone = cartPaymentRequest.customerShippingInfo.phone;
    order.receiverEmail = cartPaymentRequest.customerShippingInfo.email;
    order.courierName = cartPaymentRequest.courierName;

    order.total = totalPrice;
    order.totalCurrency = currency;
    order.subTotal = totalPrice;
    order.subTotalCurrency = currency;
    order.language = language;

    // Save the order using repository
    const savedOrder = await this.orderRepository.saveOrder(order, queryRunner);

    // Create and save customer contact info using toEntity() method
    if (cartPaymentRequest.customerContactInfo) {
      const customerContactInfo =
        cartPaymentRequest.customerContactInfo.toEntity(savedOrder);
      savedOrder.customerContactInfo = await queryRunner.manager.save(
        OrderCustomerContactInfo,
        customerContactInfo,
      );
    }

    // Create and save customer shipping info using toEntity() method
    if (cartPaymentRequest.customerShippingInfo) {
      const customerShippingInfo =
        cartPaymentRequest.customerShippingInfo.toEntity(savedOrder);
      savedOrder.customerShippingInfo = await queryRunner.manager.save(
        OrderCustomerShippingInfo,
        customerShippingInfo,
      );
    }

    // Create translations for all languages found in all products
    const allTranslations = products.flatMap((p) => p.translations || []);
    const uniqueLanguages = [
      ...new Set(allTranslations.map((t) => t.language)),
    ];

    const translations = this.createOrderTranslations(
      products,
      uniqueLanguages,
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
   * Find products by item IDs
   * @param itemIds Array of product IDs
   * @param queryRunner The query runner for transaction
   * @returns Array of product entities with translations
   */
  private async findProductsByItemIds(
    itemIds: string[],
    queryRunner: QueryRunner,
  ): Promise<Product[]> {
    const products = await this.productRepository.findAllByItemIds(
      itemIds,
      queryRunner,
    );

    if (!products || products.length === 0) {
      throw new NotFoundException(ProductError.NO_PRODUCTS_FOUND);
    }

    return products;
  }

  /**
   * Create order details for all cart items
   * @param order The order
   * @param products All products
   * @param items Cart items with quantities
   * @param language The language
   * @param queryRunner The query runner for transaction
   * @returns Array of created order details with translations
   */
  private async createOrderDetailsWithTranslations(
    order: Order,
    products: Product[],
    items: CartItemDto[],
    language: Language,
    queryRunner: QueryRunner,
  ): Promise<OrderDetail[]> {
    const orderDetails: OrderDetail[] = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.id);
      if (!product) continue;

      // Create the order detail
      const orderDetail = await this.initOrderDetail(
        order,
        product,
        language,
        item.quantity,
      );

      // Save the order detail
      const savedOrderDetail = await queryRunner.manager.save(
        OrderDetail,
        orderDetail,
      );

      // Create translations for all languages in the product
      const translations = this.createOrderDetailTranslations(
        product.translations || [],
        savedOrderDetail,
      );

      // Save the translations
      savedOrderDetail.translations = await queryRunner.manager.save(
        OrderDetailTranslation,
        translations,
      );

      orderDetails.push(savedOrderDetail);
    }

    return orderDetails;
  }

  /**
   * Create an order detail for a product
   * @param order The order
   * @param product The product
   * @param language The language
   * @param quantity The quantity
   * @returns The created order detail
   */
  private async initOrderDetail(
    order: Order,
    product: Product,
    language: Language,
    quantity: number = 1,
  ): Promise<OrderDetail> {
    // Create a new order detail
    const orderDetail = new OrderDetail();
    orderDetail.order = order;
    orderDetail.product = product;
    orderDetail.quantity = quantity;

    // Get product translation for the selected language
    const productTranslation =
      product.translations?.find((pt) => pt.language === language) ||
      product.translations?.[0]; // Fallback to first translation

    if (!productTranslation) {
      throw new NotFoundException(ProductError.PRODUCT_TRANSLATION_NOT_FOUND);
    }

    orderDetail.itemPrice = productTranslation.price;
    orderDetail.itemPriceCurrency = productTranslation.priceCurrency;
    orderDetail.itemTotalPrice = productTranslation.price * quantity;
    orderDetail.itemTotalPriceCurrency = productTranslation.priceCurrency;

    // Set thumbnail URL if available
    if (product.productImageUrls) {
      orderDetail.itemThumbnailUrl = product.productImageUrls;
    }

    return orderDetail;
  }

  /**
   * Create order detail translations for a product
   * @param productTranslations The product translations
   * @param orderDetail The order detail
   * @returns Array of order detail translations
   */
  private createOrderDetailTranslations(
    productTranslations: ProductTranslation[],
    orderDetail: OrderDetail,
  ): OrderDetailTranslation[] {
    return productTranslations.map((t) => {
      const translation = new OrderDetailTranslation();
      translation.orderDetail = orderDetail;
      translation.language = t.language;
      translation.itemName = t.name;
      translation.itemDescription = t.specification;
      return translation;
    });
  }

  /**
   * Create order translations for multiple products
   * @param products The products being purchased
   * @param languages Unique languages found in products
   * @param order The order
   * @returns Array of order translations
   */
  private createOrderTranslations(
    products: Product[],
    languages: Language[],
    order: Order,
  ): OrderTranslation[] {
    if (!products || products.length === 0) {
      this.logger.warn('No products found for creating order translations', {
        orderId: order.id,
      });
      return [];
    }

    // Always use the first product in the list
    const firstProduct = products[0];

    return languages
      .filter((language) => {
        if (!language) {
          this.logger.warn('Invalid language for creating order translation', {
            orderId: order.id,
            language,
          });
          return false;
        }
        return true;
      })
      .map((language) => {
        const translation = new OrderTranslation();
        translation.order = order;
        translation.language = language;

        // Always get name from the FIRST product, but in the current translation language
        const productTranslation = firstProduct.translations?.find(
          (pt) => pt.language === language,
        );

        // If no translation exists for this language in first product,
        // fallback to first available translation of first product
        const productName =
          productTranslation?.name ||
          (firstProduct.translations && firstProduct.translations.length > 0
            ? firstProduct.translations[0].name
            : 'Unknown Product');

        // Create order name based on product count
        if (products.length === 1) {
          translation.orderName = productName;
        } else {
          // Multiple products - use first product name in current language with language-specific suffix
          if (language === Language.EN) {
            translation.orderName = `${productName} and other`;
          } else if (language === Language.KO) {
            translation.orderName = `${productName} 기타`;
          } else {
            // Fallback for other languages
            translation.orderName = `${productName} and other`;
          }
        }

        return translation;
      });
  }

  /**
   * Preview order with latest prices and availability
   * @param request The preview order request
   * @returns Preview order response with latest prices
   */
  async previewOrder(
    request: PreviewOrderRequestDto,
  ): Promise<PreviewOrderResponseDto> {
    this.logger.log('Previewing order', { itemsCount: request.items.length });

    try {
      // Extract unique product IDs
      const productIds = [...new Set(request.items.map((item) => item.id))];

      let frame;
      const hasFramedItems = request.items.some(
        (item) => item.isFrame === true,
      );
      if (hasFramedItems) {
        frame = await this.frameRepository.findLatestFrame();
      }

      // Use existing ProductRepository method to find products with translations
      const products =
        await this.productRepository.findAllByItemIds(productIds);

      // Use DTO static method to process everything
      const response = PreviewOrderResponseDto.fromCartAndProducts(
        request.items,
        products,
        frame,
      );

      this.logger.log('Order preview completed', {
        availableItems: response.availableItemsCount,
        unavailableItems: response.unavailableItemsCount,
      });

      return response;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_PREVIEW_ORDER,
        error,
        { request },
      );
    }
  }

  /**
   * Calculate shipping rates using DHL Express based on cart items
   * @param request The cart payment request containing items and shipping info
   * @returns Available shipping services with rates
   */
  async calculateShippingRate(
    request: CartPaymentRequestDto,
  ): Promise<ShippingRateResponseDto> {
    this.logger.log('Calculating shipping rate with DHL from cart', {
      itemsCount: request.items.length,
      courierName: request.courierName,
    });

    try {
      // Extract item IDs from cart
      const itemIds = request.items.map((item) => item.id);

      // Find all products to get their weights
      const products = await this.productRepository.findAllByItemIds(itemIds);

      const frame = await this.frameRepository.findLatestFrame();

      const totalItemsPrice = request.items.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.id);
        if (product) {
          const productTranslation =
            product.translations?.find(
              (t) => t.language === (request.language || Language.EN),
            ) || product.translations?.[0]; // fallback to first translation

          if (item.isFrame && productTranslation) {
            const frameTranslation =
              frame?.translations?.find(
                (t) => t.language === (request.language || Language.EN),
              ) || frame?.translations?.[0];
            if (frameTranslation) {
              return (
                sum +
                (productTranslation.price + frameTranslation.price) *
                  item.quantity
              );
            }
          }
          if (productTranslation) {
            return sum + productTranslation.price * item.quantity;
          }
        }
        return sum; // return current sum if product not found
      }, 0);

      // Calculate total weight and create package info from cart items
      const { totalWeight, packageDimensions } = this._calculatePackageSize(
        products,
        request.items,
      );

      // Get rates from DHL
      const dhlResponse = await this._getDhlRate(
        totalWeight,
        packageDimensions,
        request,
      );

      // Parse DHL response
      let service: ShippingServiceDto = {} as ShippingServiceDto;

      if (dhlResponse?.products && Array.isArray(dhlResponse.products)) {
        const dhlExpressWorldwide = dhlResponse.products.find(
          (p) => p.productCode === 'P',
        );

        // Parse detailed pricing
        const costBreakdown = this.extractCostBreakdown(dhlExpressWorldwide);

        service = {
          serviceCode:
            dhlExpressWorldwide.productCode || dhlExpressWorldwide.serviceCode,
          serviceName:
            dhlExpressWorldwide.productName ||
            dhlExpressWorldwide.serviceName ||
            dhlExpressWorldwide.localProductName,
          totalPrice: parseFloat(
            dhlExpressWorldwide.totalPrice?.[0]?.price ||
              dhlExpressWorldwide.price ||
              0,
          ),
          currency:
            dhlExpressWorldwide.totalPrice?.[0]?.priceCurrency ||
            dhlExpressWorldwide.currency ||
            'USD',
          costBreakdown: costBreakdown,
          deliveryDate: dhlExpressWorldwide.deliveryCapabilities
            ?.estimatedDeliveryDateAndTime
            ? new Date(
                dhlExpressWorldwide.deliveryCapabilities.estimatedDeliveryDateAndTime,
              )
                .toISOString()
                .substring(0, 10)
            : undefined,
          transitTime:
            dhlExpressWorldwide.deliveryCapabilities?.transitTime || undefined,
          valueAddedServices:
            dhlExpressWorldwide.valueAddedServices?.map(
              (vas) => vas.serviceCode,
            ) || [],
        };
      }

      return ShippingRateResponseDto.create(
        'DHL',
        service,
        totalItemsPrice,
        request.language,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_CALCULATE_SHIPPING_RATE,
        error,
        { request },
      );
    }
  }

  private async _getDhlRate(
    totalWeight,
    packageDimensions,
    request: CartPaymentRequestDto,
  ) {
    // Create DHL request using shipping information from CartPaymentRequestDto
    const dhlRequest = {
      origin: {
        countryCode: PICKUP_ADDRESS.countryCode,
        postalCode: PICKUP_ADDRESS.postalCode,
        city: PICKUP_ADDRESS.city,
      },
      destination: {
        countryCode: this.extractCountryCode(
          request.customerShippingInfo.deliveryAddress,
        ),
        postalCode: this.extractPostalCode(
          request.customerShippingInfo.deliveryAddress,
        ),
        city: this.extractCity(request.customerShippingInfo.deliveryAddress),
      },
      packages: [
        {
          weight: Math.max(totalWeight, 0.1), // Minimum 0.1kg
          length: packageDimensions.length,
          width: packageDimensions.width,
          height: packageDimensions.height,
        },
      ],
      serviceDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
        .toISOString()
        .substring(0, 10), // Tomorrow
      accountNumber: '593262100', // Use default DHL account
    };

    return await this.dhlExpressService.getRates(dhlRequest);
  }

  /**
   * Calculate total weight and package dimensions from cart items
   */
  private _calculatePackageSize(products: Product[], items: CartItemDto[]) {
    // Calculate total weight and create package info from cart items
    let totalWeight = 0;
    const packageDimensions = { length: 0, width: 0, height: 0 };

    for (const cartItem of items) {
      const product = products.find((p) => p.id === cartItem.id);
      if (product) {
        // Use product weight or default weight if not available
        const itemWeight = product.frameSize!.weight || 0.5; // Default 0.5kg per item
        totalWeight += itemWeight * cartItem.quantity;

        // Accumulate dimensions (simplified approach)
        if (product.frameSize!.length)
          packageDimensions.length = Math.max(
            packageDimensions.length,
            product.frameSize!.length,
          );
        if (product.frameSize!.width)
          packageDimensions.width = Math.max(
            packageDimensions.width,
            product.frameSize!.width,
          );
        if (product.frameSize!.height)
          packageDimensions.height +=
            (product.frameSize!.height || 5) * cartItem.quantity; // Stack items
      }
    }
    return {
      totalWeight,
      packageDimensions,
    };
  }

  /**
   * Extract country code from delivery address
   */
  private extractCountryCode(deliveryAddress: string): string {
    // Simple extraction logic - you might want to enhance this
    // For now, assume format includes country code or use mapping
    const lowerAddr = deliveryAddress.toLowerCase();

    if (lowerAddr.includes('usa') || lowerAddr.includes('united states'))
      return 'US';
    if (lowerAddr.includes('japan') || lowerAddr.includes('jp')) return 'JP';
    if (lowerAddr.includes('china') || lowerAddr.includes('cn')) return 'CN';
    if (lowerAddr.includes('vietnam') || lowerAddr.includes('vn')) return 'VN';
    if (lowerAddr.includes('thailand') || lowerAddr.includes('th')) return 'TH';
    if (lowerAddr.includes('singapore') || lowerAddr.includes('sg'))
      return 'SG';

    return 'US'; // Default fallback
  }

  /**
   * Extract postal code from delivery address
   */
  private extractPostalCode(deliveryAddress: string): string {
    // Simple regex to find postal code patterns
    const postalCodeMatch = deliveryAddress.match(/\b\d{5,6}\b/);
    return postalCodeMatch ? postalCodeMatch[0] : '73000'; // Default fallback
  }

  /**
   * Extract city from delivery address
   */
  private extractCity(deliveryAddress: string): string {
    // Simple extraction - take first word that looks like a city
    const parts = deliveryAddress.split(',');
    if (parts.length > 1) {
      return parts[parts.length - 2].trim(); // Assume city is second to last part
    }
    return 'New York'; // Default fallback
  }

  /**
   * Extract detailed cost breakdown from DHL response - only process actual DHL data
   */
  private extractCostBreakdown(
    dhlProduct: any,
  ): ShippingCostBreakdownDto | undefined {
    const currency = dhlProduct.totalPrice?.[0]?.priceCurrency || 'USD';
    let basePrice = 0;
    const fees: ShippingFeeItemDto[] = [];

    // Parse detailedPriceBreakdown - only actual DHL structure
    if (
      dhlProduct.detailedPriceBreakdown &&
      Array.isArray(dhlProduct.detailedPriceBreakdown)
    ) {
      this.logger.log('Processing DHL detailedPriceBreakdown');

      // Find primary currency breakdown (BILLC or PULCL)
      const primaryBreakdown = this.findPrimaryCurrencyBreakdown(
        dhlProduct.detailedPriceBreakdown,
      );

      if (
        primaryBreakdown?.breakdown &&
        Array.isArray(primaryBreakdown.breakdown)
      ) {
        for (const item of primaryBreakdown.breakdown) {
          const processedFee = this.processDhlFeeItem(item, currency);

          if (processedFee) {
            if (
              this.isBaseServicePrice(
                processedFee.name,
                processedFee.serviceCode || '',
              )
            ) {
              basePrice = processedFee.price;
            } else {
              fees.push(processedFee);
            }
          }
        }
      }
    }

    // Calculate total from actual charged fees only
    const chargedFeesTotal = fees
      .filter((fee) => fee.isCharged)
      .reduce((sum, fee) => sum + fee.price, 0);

    const totalAmount = basePrice + chargedFeesTotal;

    return {
      basePrice,
      currency,
      fees: this.sortFeesByPriority(fees),
      totalAmount,
      feesCount: fees.length,
    };
  }

  /**
   * Find the primary currency breakdown from DHL response
   */
  private findPrimaryCurrencyBreakdown(breakdowns: any[]): any | null {
    // Priority: BILLC > PULCL > BASEC > first available
    const priorities = ['BILLC', 'PULCL', 'BASEC'];

    for (const currencyType of priorities) {
      const breakdown = breakdowns.find(
        (item) => item.currencyType === currencyType,
      );
      if (breakdown) {
        this.logger.log(`Using ${currencyType} currency breakdown`);
        return breakdown;
      }
    }

    // Fallback to first available breakdown
    if (breakdowns.length > 0) {
      this.logger.log(
        `Using first available breakdown: ${breakdowns[0].currencyType}`,
      );
      return breakdowns[0];
    }

    return null;
  }

  /**
   * Process individual DHL fee item
   */
  private processDhlFeeItem(
    item: any,
    currency: string,
  ): ShippingFeeItemDto | null {
    const serviceCode = item.serviceCode || '';
    const serviceName = item.name || '';

    // Skip items without name
    if (!serviceName) {
      return null;
    }

    // Parse price - use 0 if undefined, null, or not a valid number
    let price = 0;
    if (item.price !== undefined && item.price !== null) {
      const parsedPrice = parseFloat(item.price);
      if (!isNaN(parsedPrice)) {
        price = parsedPrice;
      }
    }

    const isCharged = price > 0;
    const feeMetadata = this.getDhlServiceMetadata(serviceCode, serviceName);

    return {
      serviceCode: serviceCode || undefined,
      name: serviceName,
      price,
      currency,
      category: feeMetadata.category,
      isMandatory: feeMetadata.isMandatory,
      isCharged,
      status: this.determineServiceStatus(isCharged, feeMetadata),
      description: feeMetadata.description || serviceName,
    };
  }

  /**
   * Get metadata for DHL service codes
   */
  private getDhlServiceMetadata(
    serviceCode: string,
    serviceName: string,
  ): {
    category: string;
    isMandatory: boolean;
    description?: string;
  } {
    const code = serviceCode.toUpperCase();
    const name = serviceName.toUpperCase();

    // Service code mapping
    const serviceMap: Record<string, any> = {
      FF: {
        category: 'FUEL',
        isMandatory: true,
        description: 'Fuel surcharge for transportation costs',
      },
      YB: {
        category: 'SURCHARGE',
        isMandatory: true,
        description: 'Oversize package handling fee',
      },
      FD: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Carbon-reduced shipping (GoGreen Plus)',
      },
      FE: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Carbon-reduced shipping (GoGreen Plus)',
      },
      FT: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Carbon-reduced shipping (GoGreen Plus)',
      },
      DD: {
        category: 'DUTY_TAX',
        isMandatory: false,
        description: 'Duties and taxes paid by sender',
      },
      DS: {
        category: 'DUTY_TAX',
        isMandatory: true,
        description: 'Duties and taxes unpaid',
      },
      II: {
        category: 'INSURANCE',
        isMandatory: false,
        description: 'Shipment value protection',
      },
      MA: {
        category: 'SURCHARGE',
        isMandatory: true,
        description: 'Address correction fee',
      },
      AB: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Saturday pickup service',
      },
      LX: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Hold for collection at DHL location',
      },
      DT: {
        category: 'CUSTOMS',
        isMandatory: false,
        description: 'Import billing service',
      },
      '30': {
        category: 'CUSTOMS',
        isMandatory: false,
        description: 'Import billing account',
      },
      CH: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Smart sensor tracking',
      },
      CJ: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Onboard courier service',
      },
      LG: {
        category: 'OPTIONAL',
        isMandatory: false,
        description: 'Cold storage handling',
      },
    };

    // Check service code first
    if (serviceMap[code]) {
      return serviceMap[code];
    }

    // Fallback to name-based categorization
    if (name.includes('FUEL')) return { category: 'FUEL', isMandatory: true };
    if (name.includes('OVERSIZE') || name.includes('SURCHARGE'))
      return {
        category: 'SURCHARGE',
        isMandatory: true,
      };
    if (name.includes('SECURITY'))
      return {
        category: 'SECURITY',
        isMandatory: true,
      };
    if (name.includes('CUSTOMS') || name.includes('CLEARANCE'))
      return {
        category: 'CUSTOMS',
        isMandatory: true,
      };
    if (name.includes('DUTY') || name.includes('TAX'))
      return { category: 'DUTY_TAX', isMandatory: false };
    if (name.includes('VAT') || name.includes('GST'))
      return {
        category: 'VAT',
        isMandatory: false,
      };
    if (name.includes('INSURANCE') || name.includes('PROTECTION'))
      return {
        category: 'INSURANCE',
        isMandatory: false,
      };
    if (name.includes('GOGREEN') || name.includes('CARBON'))
      return {
        category: 'OPTIONAL',
        isMandatory: false,
      };

    // Default
    return { category: 'OTHER', isMandatory: false };
  }

  /**
   * Determine service status based on charge and metadata
   */
  private determineServiceStatus(
    isCharged: boolean,
    metadata: { isMandatory: boolean; category: string },
  ): 'INCLUDED' | 'AVAILABLE' | 'NOT_AVAILABLE' {
    if (isCharged) {
      return 'INCLUDED';
    }

    // For non-charged items, determine availability based on service type
    const availableCategories = ['INSURANCE', 'OPTIONAL', 'DUTY_TAX'];
    if (availableCategories.includes(metadata.category)) {
      return 'AVAILABLE';
    }

    return 'NOT_AVAILABLE';
  }

  /**
   * Sort fees by priority for better UX
   */
  private sortFeesByPriority(fees: ShippingFeeItemDto[]): ShippingFeeItemDto[] {
    const categoryPriority: Record<string, number> = {
      FUEL: 1,
      SURCHARGE: 2,
      SECURITY: 3,
      CUSTOMS: 4,
      DUTY_TAX: 5,
      VAT: 6,
      INSURANCE: 7,
      OPTIONAL: 8,
      OTHER: 9,
    };

    return fees.sort((a, b) => {
      // Charged fees first
      if (a.isCharged !== b.isCharged) {
        return a.isCharged ? -1 : 1;
      }

      // Then by category priority
      const aPriority = categoryPriority[a.category] || 99;
      const bPriority = categoryPriority[b.category] || 99;

      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }

      // Finally by name
      return a.name.localeCompare(b.name);
    });
  }

  /**
   * Check if this is the base service price (not an additional fee)
   */
  private isBaseServicePrice(
    serviceName: string,
    serviceCode: string,
  ): boolean {
    const name = serviceName.toUpperCase();
    const code = serviceCode.toUpperCase();

    // Base service patterns
    return (
      name.includes('MEDICAL EXPRESS') ||
      name.includes('EXPRESS WORLDWIDE') ||
      name.includes('NEXT DAY') ||
      name.includes('EXPRESS 12:00') ||
      name.includes('EXPRESS 10:30') ||
      code === 'BASE' ||
      code === 'RATE'
    );
  }
}
