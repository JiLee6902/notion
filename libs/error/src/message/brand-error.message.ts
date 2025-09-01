import { BaseError } from '../interface/base-error.interface';

export const BrandError = {
  ERROR_WHILE_CREATE_BRAND: {
    error_id: 'BRAND_00001',
    error_message_en: 'Error while creating brand',
    error_message_ko: '브랜드 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_BRAND: {
    error_id: 'BRAND_00002',
    error_message_en: 'Error while updating brand',
    error_message_ko: '브랜드 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_BRAND: {
    error_id: 'BRAND_00003',
    error_message_en: 'Error while deleting brand',
    error_message_ko: '브랜드 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_BRANDS: {
    error_id: 'BRAND_00004',
    error_message_en: 'Error while finding brands',
    error_message_ko: '브랜드 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_BRAND_BY_ID: {
    error_id: 'BRAND_00005',
    error_message_en: 'Error while finding brand by ID',
    error_message_ko: 'ID로 브랜드 검색 중 오류가 발생했습니다',
  },
  BRAND_NOT_FOUND: {
    error_id: 'BRAND_00006',
    error_message_en: 'Brand not found',
    error_message_ko: '브랜드를 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_BRANDS: {
    error_id: 'BRAND_00007',
    error_message_en: 'Error while deleting multiple brands',
    error_message_ko: '여러 브랜드 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_BRANDS: {
    error_id: 'BRAND_00008',
    error_message_en: 'Error while filtering brands',
    error_message_ko: '브랜드 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_BRAND_BY_NAMES: {
    error_id: 'BRAND_00009',
    error_message_en: 'Brand name already exists',
    error_message_ko: '브랜드 이름이 이미 존재합니다',
  },
} satisfies Record<string, BaseError>;
