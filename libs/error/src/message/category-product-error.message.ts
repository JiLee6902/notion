import { BaseError } from '../interface/base-error.interface';

export const CategoryProductError = {
  ERROR_WHILE_CREATE_CATEGORY_PRODUCT: {
    error_id: 'CATEGORY_PRODUCT_00001',
    error_message_en: 'Error while creating category product',
    error_message_ko: '제품 카테고리 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_CATEGORY_PRODUCT: {
    error_id: 'CATEGORY_PRODUCT_00002',
    error_message_en: 'Error while updating category product',
    error_message_ko: '제품 카테고리 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_CATEGORY_PRODUCT: {
    error_id: 'CATEGORY_PRODUCT_00003',
    error_message_en: 'Error while deleting category product',
    error_message_ko: '제품 카테고리 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_PRODUCTS: {
    error_id: 'CATEGORY_PRODUCT_00004',
    error_message_en: 'Error while finding category products',
    error_message_ko: '제품 카테고리 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_PRODUCT_BY_ID: {
    error_id: 'CATEGORY_PRODUCT_00005',
    error_message_en: 'Error while finding category product by ID',
    error_message_ko: 'ID로 제품 카테고리 검색 중 오류가 발생했습니다',
  },
  CATEGORY_PRODUCT_NOT_FOUND: {
    error_id: 'CATEGORY_PRODUCT_00006',
    error_message_en: 'Category product not found',
    error_message_ko: '제품 카테고리를 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_CATEGORY_PRODUCTS: {
    error_id: 'CATEGORY_PRODUCT_00007',
    error_message_en: 'Error while deleting multiple category products',
    error_message_ko: '여러 제품 카테고리 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_CATEGORY_PRODUCTS: {
    error_id: 'CATEGORY_PRODUCT_00008',
    error_message_en: 'Error while filtering category products',
    error_message_ko: '제품 카테고리 필터링 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
