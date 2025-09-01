import { BaseError } from '../interface/base-error.interface';

export const CustomerProfileError = {
  ERROR_WHILE_CHECKING_CUSTOMER_PROFILE_EXISTS: {
    error_id: 'CUSTOMER_PROFILE_00001',
    error_message_en: 'Error while checking if customer profile exists',
    error_message_ko: '고객 프로필 존재 여부 확인 중 오류가 발생했습니다',
  },
  PROFILE_NOT_BOUGHT: {
    error_id: 'CUSTOMER_PROFILE_00002',
    error_message_en: 'Profile not bought by customer',
    error_message_ko: '고객이 프로필을 구매하지 않았습니다',
  },
} satisfies Record<string, BaseError>;
