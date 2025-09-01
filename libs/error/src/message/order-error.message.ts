import { BaseError } from '../interface';

export const OrderError = {
  ERROR_WHILE_CREATE_ORDER: {
    error_id: 'ORDER_00001',
    error_message_en: 'Error while creating order',
    error_message_ko: '주문 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_ORDER: {
    error_id: 'ORDER_00002',
    error_message_en: 'Error while updating order',
    error_message_ko: '주문 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_ORDER: {
    error_id: 'ORDER_00003',
    error_message_en: 'Error while deleting order',
    error_message_ko: '주문 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_ORDERS: {
    error_id: 'ORDER_00004',
    error_message_en: 'Error while finding orders',
    error_message_ko: '주문 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_ORDER_BY_ID: {
    error_id: 'ORDER_00005',
    error_message_en: 'Error while finding order by ID',
    error_message_ko: 'ID로 주문 검색 중 오류가 발생했습니다',
  },
  ORDER_NOT_FOUND: {
    error_id: 'ORDER_00006',
    error_message_en: 'Order not found',
    error_message_ko: '주문을 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_ORDERS: {
    error_id: 'ORDER_00007',
    error_message_en: 'Error while deleting multiple orders',
    error_message_ko: '여러 주문 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_ORDERS: {
    error_id: 'ORDER_00008',
    error_message_en: 'Error while filtering orders',
    error_message_ko: '주문 필터링 중 오류가 발생했습니다',
  },
  ORDER_NUMBER_ALREADY_EXISTS: {
    error_id: 'ORDER_00009',
    error_message_en: 'Order number already exists',
    error_message_ko: '주문 번호가 이미 존재합니다',
  },
  ERROR_WHILE_FIND_ORDER_BY_ORDER_NUMBER: {
    error_id: 'ORDER_00010',
    error_message_en: 'Error while finding order by order number',
    error_message_ko: '주문 번호로 주문 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_ORDER_STATUS: {
    error_id: 'ORDER_00011',
    error_message_en: 'Error while updating order status',
    error_message_ko: '주문 상태 업데이트 중 오류가 발생했습니다',
  },
  INVALID_ORDER_DATA: {
    error_id: 'ORDER_00012',
    error_message_en: 'Invalid order data',
    error_message_ko: '유효하지 않은 주문 데이터입니다',
  },
  ORDER_ALREADY_EXISTS: {
    error_id: 'ORDER_00013',
    error_message_en: 'Order already exists',
    error_message_ko: '주문이 이미 존재합니다',
  },
  INSUFFICIENT_PRODUCT_QUANTITY: {
    error_id: 'ORDER_00014',
    error_message_en: 'Insufficient product quantity',
    error_message_ko: '제품 재고가 부족합니다',
  },
  INVALID_ORDER_STATUS_TRANSITION: {
    error_id: 'ORDER_00015',
    error_message_en: 'Invalid order status transition',
    error_message_ko: '유효하지 않은 주문 상태 변경입니다',
  },
  ERROR_WHILE_UPDATE_TRANSACTION_STATUS: {
    error_id: 'ORDER_00016',
    error_message_en: 'Error while updating transaction status',
    error_message_ko: '거래 상태 업데이트 중 오류가 발생했습니다',
  },
  ORDER_DETAILS_NOT_FOUND: {
    error_id: 'ORDER_00017',
    error_message_en: 'Order details not found',
    error_message_ko: '주문 세부 정보를 찾을 수 없습니다',
  },
  ORDER_DETAILS_PROFILE_NOT_FOUND: {
    error_id: 'ORDER_00018',
    error_message_en: 'Order details profile not found',
    error_message_ko: '주문 세부 정보 프로필을 찾을 수 없습니다',
  },
  ERROR_WHILE_GET_ORDER_DETAILS: {
    error_id: 'ORDER_00019',
    error_message_en: 'Error while getting order details',
    error_message_ko: '주문 세부 정보를 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_ORDERS: {
    error_id: 'ORDER_00020',
    error_message_en: 'Error while getting orders',
    error_message_ko: '주문을 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_SAVE_ORDER: {
    error_id: 'ORDER_00021',
    error_message_en: 'Error while saving order',
    error_message_ko: '주문을 저장하는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_SAVE_ORDER_TRANSLATIONS: {
    error_id: 'ORDER_00022',
    error_message_en: 'Error while saving order translations',
    error_message_ko: '주문 번역을 저장하는 중 오류가 발생했습니다',
  },
  ORDER_DETAILS_PRODUCT_NOT_FOUND: {
    error_id: 'ORDER_00023',
    error_message_en: 'Order details product not found',
    error_message_ko: '주문 세부 정보 제품을 찾을 수 없습니다',
  },
  ERROR_WHILE_PREVIEW_ORDER: {
    error_id: 'ORDER_00024',
    error_message_en: 'Error while previewing order',
    error_message_ko: '주문 미리보기 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CALCULATE_SHIPPING_RATE: {
    error_id: 'ORDER_00025',
    error_message_en: 'Error while calculating shipping rate',
    error_message_ko: '배송비 계산 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
