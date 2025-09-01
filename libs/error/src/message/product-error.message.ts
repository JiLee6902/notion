import { BaseError } from '../interface';

export const ProductError = {
  ERROR_WHILE_CREATE_PRODUCT: {
    error_id: 'PRODUCT_00001',
    error_message_en: 'Error while creating product',
    error_message_ko: '제품 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_PRODUCT: {
    error_id: 'PRODUCT_00002',
    error_message_en: 'Error while updating product',
    error_message_ko: '제품 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_PRODUCT: {
    error_id: 'PRODUCT_00003',
    error_message_en: 'Error while deleting product',
    error_message_ko: '제품 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_PRODUCTS: {
    error_id: 'PRODUCT_00004',
    error_message_en: 'Error while finding products',
    error_message_ko: '제품 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_PRODUCT_BY_ID: {
    error_id: 'PRODUCT_00005',
    error_message_en: 'Error while finding product by ID',
    error_message_ko: 'ID로 제품 검색 중 오류가 발생했습니다',
  },
  PRODUCT_NOT_FOUND: {
    error_id: 'PRODUCT_00006',
    error_message_en: 'Product not found',
    error_message_ko: '제품을 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_PRODUCTS: {
    error_id: 'PRODUCT_00007',
    error_message_en: 'Error while deleting multiple products',
    error_message_ko: '여러 제품 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_PRODUCTS: {
    error_id: 'PRODUCT_00008',
    error_message_en: 'Error while filtering products',
    error_message_ko: '제품 필터링 중 오류가 발생했습니다',
  },
  PRODUCT_NAME_ALREADY_EXISTS: {
    error_id: 'PRODUCT_00009',
    error_message_en: 'Product name already exists',
    error_message_ko: '제품 이름이 이미 존재합니다',
  },
  PRODUCT_ALREADY_EXISTS: {
    error_id: 'PRODUCT_00010',
    error_message_en: 'Product already exists',
    error_message_ko: '제품이 이미 존재합니다',
  },
  INVALID_PRODUCT_DATA: {
    error_id: 'PRODUCT_00011',
    error_message_en: 'Invalid product data',
    error_message_ko: '유효하지 않은 제품 데이터입니다',
  },
  ERROR_WHILE_FILTER_PICKED_PRODUCTS: {
    error_id: 'PRODUCT_00012',
    error_message_en: 'Error while filtering picked products',
    error_message_ko: '선택된 제품 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_NEW_PRODUCTS: {
    error_id: 'PRODUCT_00013',
    error_message_en: 'Error while filtering new products',
    error_message_ko: '신제품 필터링 중 오류가 발생했습니다',
  },
  INVALID_PRODUCT_FILTER_TYPE: {
    error_id: 'PRODUCT_00014',
    error_message_en: 'Invalid product filter type',
    error_message_ko: '유효하지 않은 제품 필터 유형입니다',
  },
  ERROR_WHILE_FIND_PRODUCTS_BY_ITEM_IDS: {
    error_id: 'PRODUCT_00015',
    error_message_en: 'Error while finding products by item IDs',
    error_message_ko: '아이템 ID로 제품 검색 중 오류가 발생했습니다',
  },
  NO_PRODUCTS_FOUND: {
    error_id: 'PRODUCT_00016',
    error_message_en: 'No products found',
    error_message_ko: '제품을 찾을 수 없습니다',
  },
  PRODUCT_TRANSLATION_NOT_FOUND: {
    error_id: 'PRODUCT_00017',
    error_message_en: 'Product translation not found',
    error_message_ko: '제품 번역을 찾을 수 없습니다',
  },
  PICKED_PRODUCTS_LIMIT_EXCEEDED: {
    error_id: 'PRODUCT_00018',
    error_message_en:
      'Cannot pick more products. Maximum of 6 products can be picked.',
    error_message_ko:
      '더 이상 제품을 선택할 수 없습니다. 최대 6개의 제품만 선택할 수 있습니다.',
  },
  ERROR_WHILE_COUNT_PICKED_PRODUCTS: {
    error_id: 'PRODUCT_00019',
    error_message_en: 'Error while counting picked products',
    error_message_ko: '선택된 제품 개수 계산 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
