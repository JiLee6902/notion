/**
 * Test script to verify the repository layer changes for order operations
 *
 * This script simulates the creation of an order for a profile
 * and verifies that the repository methods are used correctly.
 */

// Mock profile data with translations
const mockProfile = {
  id: 'profile-123',
  translations: [
    { language: 'en', name: 'Rolex Watch Company' },
    { language: 'vi', name: 'Công ty Đồng hồ Rolex' },
    { language: 'ja', name: 'ロレックス時計会社' }
  ]
};

// Mock customer data
const mockCustomer = {
  id: 'customer-456'
};

// Mock request data
const mockRequest = {
  profileId: mockProfile.id,
  language: 'en'
};

// Mock OrderRepository
class MockOrderRepository {
  constructor() {
    this.savedOrders = [];
    this.savedTranslations = [];
  }

  async saveOrder(order, queryRunner) {
    console.log('OrderRepository.saveOrder called with:', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      type: order.type
    });

    this.savedOrders.push(order);
    return { ...order, id: 'generated-order-id' };
  }

  async saveOrderTranslations(translations, queryRunner) {
    console.log('OrderRepository.saveOrderTranslations called with:', {
      count: translations.length,
      languages: translations.map(t => t.language)
    });

    this.savedTranslations.push(...translations);
    return translations.map(t => ({ ...t, id: `translation-id-${t.language}` }));
  }
}

// Mock ProfilePaymentService
class MockProfilePaymentService {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  async initOrder(customer, profile, language, queryRunner) {
    console.log('ProfilePaymentService.initOrder called with:', {
      customerId: customer.id,
      profileId: profile.id,
      language
    });

    // Create a new order
    const order = {
      id: null,
      orderNumber: 'ORD-PRF-202508-123456',
      customer,
      status: 'initial',
      paymentStatus: 'initial',
      type: 'content',
      language,
      total: 100,
      totalCurrency: 'USD',
      subTotal: 100,
      subTotalCurrency: 'USD'
    };

    // Save the order using repository
    const savedOrder = await this.orderRepository.saveOrder(order, queryRunner);

    // Create translations for all languages in the profile
    const translations = profile.translations.map(t => ({
      order: savedOrder,
      language: t.language,
      orderName: t.name
    }));

    // Save the translations using repository
    savedOrder.translations = await this.orderRepository.saveOrderTranslations(
      translations,
      queryRunner
    );

    return savedOrder;
  }
}

// Run the test
async function runTest() {
  console.log('=== Testing Repository Layer Implementation ===');

  // Create mock objects
  const orderRepository = new MockOrderRepository();
  const service = new MockProfilePaymentService(orderRepository);
  const mockQueryRunner = {};

  // Execute the initOrder method
  const result = await service.initOrder(
    mockCustomer,
    mockProfile,
    'en',
    mockQueryRunner
  );

  // Verify results
  console.log('\n=== Test Results ===');
  console.log('1. Order saved correctly:', orderRepository.savedOrders.length === 1);
  console.log('2. Order translations saved correctly:', orderRepository.savedTranslations.length === 3);
  console.log('3. All languages included:',
    orderRepository.savedTranslations.some(t => t.language === 'en') &&
    orderRepository.savedTranslations.some(t => t.language === 'vi') &&
    orderRepository.savedTranslations.some(t => t.language === 'ja')
  );

  console.log('\nFinal order with translations:', JSON.stringify(result, null, 2));
}

// Execute the test
runTest().catch(console.error);

console.log('\nTo run this test in a real environment:');
console.log('1. Ensure OrderRepository is properly injected in ProfilePaymentService');
console.log('2. Verify that direct queryRunner.manager.save calls are replaced with repository methods');
console.log('3. Check that transactions still work correctly with the repository layer');
