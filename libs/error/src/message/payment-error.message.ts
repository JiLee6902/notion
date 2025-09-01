import { BaseError } from '../interface/base-error.interface';

export const PaymentError = {
  ERROR_WHILE_PROCESS_PAYMENT_EVENT: {
    error_id: 'PAYMENT_00001',
    error_message_en: 'Error while processing payment event',
    error_message_ko: '결제 이벤트 처리 중 오류가 발생했습니다',
  },
  ERROR_WHILE_INITIALIZE_PAYMENT_LISTENER: {
    error_id: 'PAYMENT_00002',
    error_message_en: 'Error while initializing payment listener',
    error_message_ko: '결제 리스너 초기화 중 오류가 발생했습니다',
  },
  INVALID_SIGNATURE: {
    error_id: 'PAYMENT_00003',
    error_message_en: 'Invalid signature in payment callback',
    error_message_ko: '결제 콜백의 서명이 유효하지 않습니다',
  },
  PAYMENT_AMOUNT_MISMATCH: {
    error_id: 'PAYMENT_00004',
    error_message_en:
      'Payment amount or currency does not match the order details',
    error_message_ko:
      '결제 금액 또는 통화가 주문 세부 정보와 일치하지 않습니다',
  },
  ORDER_NOT_FOUND: {
    error_id: 'PAYMENT_00005',
    error_message_en: 'Order not found for the given merchant order reference',
    error_message_ko: '주어진 판매자 주문 참조에 대한 주문을 찾을 수 없습니다',
  },
  PROFILE_ALREADY_PURCHASED: {
    error_id: 'PAYMENT_00006',
    error_message_en: 'Profile has already been purchased',
    error_message_ko: '프로필이 이미 구매되었습니다',
  },
  ERROR_WHILE_PROCESS_PORTONE_CALLBACK: {
    error_id: 'PAYMENT_00007',
    error_message_en: 'Error while processing PortOne callback',
    error_message_ko: 'PortOne 콜백 처리 중 오류가 발생했습니다',
  },
  ERROR_WHILE_SAVE_PORTONE_CALLBACK: {
    error_id: 'PAYMENT_00008',
    error_message_en: 'Error while saving PortOne callback',
    error_message_ko: 'PortOne 콜백 저장 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_PORTONE_CALLBACK: {
    error_id: 'PAYMENT_00009',
    error_message_en: 'Error while finding PortOne callback',
    error_message_ko: 'PortOne 콜백 검색 중 오류가 발생했습니다',
  },
  NO_VALID_ITEMS_IN_CART: {
    error_id: 'PAYMENT_00010',
    error_message_en: 'No valid items found in the cart',
    error_message_ko: '장바구니에 유효한 항목이 없습니다',
  },
  PORTONE_API_CONFIG_ERROR: {
    error_id: 'PAYMENT_00011',
    error_message_en: 'PortOne API key or secret key is not configured',
    error_message_ko: 'PortOne API 키 또는 시크릿 키가 구성되지 않았습니다',
  },
  PORTONE_JWT_TOKEN_ERROR: {
    error_id: 'PAYMENT_00012',
    error_message_en: 'Failed to create JWT token for PortOne API',
    error_message_ko: 'PortOne API용 JWT 토큰 생성에 실패했습니다',
  },
  PORTONE_SIGNATURE_ERROR: {
    error_id: 'PAYMENT_00013',
    error_message_en: 'Failed to generate signature hash for PortOne API',
    error_message_ko: 'PortOne API용 서명 해시 생성에 실패했습니다',
  },
  PORTONE_PAYMENT_LINK_ERROR: {
    error_id: 'PAYMENT_00014',
    error_message_en: 'Failed to generate payment link for PortOne API',
    error_message_ko: 'PortOne API용 결제 링크 생성에 실패했습니다',
  },
  WEBHOOK_VERIFICATION_ERROR: {
    error_id: 'PAYMENT_00015',
    error_message_en: 'Webhook verification failed for PortOne callback',
    error_message_ko: 'PortOne 콜백의 웹훅 검증에 실패했습니다',
  },
  PAYMENT_SYNC_ERROR: {
    error_id: 'PAYMENT_00016',
    error_message_en: 'Error while synchronizing payment data',
    error_message_ko: '결제 데이터 동기화 중 오류가 발생했습니다',
  },
  PORTONE_API_AUTH_ERROR: {
    error_id: 'PAYMENT_00017',
    error_message_en: 'Failed to authenticate with PortOne API',
    error_message_ko: 'PortOne API 인증에 실패했습니다',
  },
  ERROR_WHILE_FETCH_PORTONE_PAYMENT_INFO: {
    error_id: 'PAYMENT_00018',
    error_message_en:
      'Error while fetching payment information from PortOne API',
    error_message_ko:
      'PortOne API에서 결제 정보를 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_SAVE_PORTONE_PAYMENT_INFO: {
    error_id: 'PAYMENT_00019',
    error_message_en: 'Error while saving PortOne payment information',
    error_message_ko: 'PortOne 결제 정보 저장 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_PORTONE_PAYMENT_INFO: {
    error_id: 'PAYMENT_00020',
    error_message_en: 'Error while getting PortOne payment information',
    error_message_ko: 'PortOne 결제 정보를 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_PORTONE_PAYMENT_INFO: {
    error_id: 'PAYMENT_00021',
    error_message_en: 'Error while updating PortOne payment information',
    error_message_ko: 'PortOne 결제 정보 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REFRESH_PORTONE_PAYMENT_INFO: {
    error_id: 'PAYMENT_00022',
    error_message_en: 'Error while refreshing PortOne payment information',
    error_message_ko: 'PortOne 결제 정보 새로 고침 중 오류가 발생했습니다',
  },
  WEBHOOK_PROCESSING_ERROR: {
    error_id: 'PAYMENT_00023',
    error_message_en: 'Error while processing PortOne webhook',
    error_message_ko: 'PortOne 웹훅 처리 중 오류가 발생했습니다',
  },
  DHL_SHIPPING_RATE_ERROR: {
    error_id: 'PAYMENT_00024',
    error_message_en: 'Unable to calculate shipping rate from DHL',
    error_message_ko: 'DHL에서 배송비를 계산할 수 없습니다',
  },
  CART_PRICING_ERROR: {
    error_id: 'PAYMENT_00025',
    error_message_en: 'Error while calculating cart pricing',
    error_message_ko: '장바구니 가격 계산 중 오류가 발생했습니다',
  },
  DHL_SHIPMENT_CREATION_ERROR: {
    error_id: 'PAYMENT_00026',
    error_message_en: 'Failed to create DHL shipment',
    error_message_ko: 'DHL 배송 생성에 실패했습니다',
  },
  CART_VALIDATION_ERROR: {
    error_id: 'PAYMENT_00027',
    error_message_en: 'Cart validation failed',
    error_message_ko: '장바구니 검증에 실패했습니다',
  },
} satisfies Record<string, BaseError>;
