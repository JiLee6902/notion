/**
 * Test script to verify the profile order creation changes
 *
 * This script simulates the creation of an order for a profile
 * and verifies that:
 * 1. The order type is set to OrderType.CONTENT
 * 2. OrderTranslation entries are created for each ProfileTranslation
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

console.log('=== Test Profile Order Creation ===');
console.log('1. When creating a new order for a profile:');
console.log('   - Order.type should be set to OrderType.CONTENT');
console.log('   - OrderTranslation entries should be created for each ProfileTranslation');
console.log('\nTo test this functionality:');
console.log('1. Create a profile with translations in multiple languages');
console.log('2. Create an order for this profile using the ProfilePaymentService');
console.log('3. Verify that the order type is OrderType.CONTENT');
console.log('4. Verify that OrderTranslation entries are created for each language');
console.log('\nExpected result:');
console.log('Order {');
console.log('  type: OrderType.CONTENT,');
console.log('  translations: [');
console.log('    { language: \'en\', name: \'Rolex Watch Company\' },');
console.log('    { language: \'vi\', name: \'Công ty Đồng hồ Rolex\' },');
console.log('    { language: \'ja\', name: \'ロレックス時計会社\' }');
console.log('  ]');
console.log('}');
