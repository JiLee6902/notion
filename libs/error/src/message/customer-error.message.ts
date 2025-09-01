import { BaseError } from '../interface/base-error.interface';

export const CustomerError = {
  ERROR_WHILE_CREATE_CUSTOMER: {
    error_id: 'CUSTOMER_00001',
    error_message_en: 'Error while creating customer',
    error_message_ko: '고객 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_CUSTOMER: {
    error_id: 'CUSTOMER_00002',
    error_message_en: 'Error while updating customer',
    error_message_ko: '고객 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_CUSTOMER: {
    error_id: 'CUSTOMER_00003',
    error_message_en: 'Error while deleting customer',
    error_message_ko: '고객 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CUSTOMERS: {
    error_id: 'CUSTOMER_00004',
    error_message_en: 'Error while finding customers',
    error_message_ko: '고객 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CUSTOMER_BY_ID: {
    error_id: 'CUSTOMER_00005',
    error_message_en: 'Error while finding customer by ID',
    error_message_ko: 'ID로 고객 검색 중 오류가 발생했습니다',
  },
  CUSTOMER_NOT_FOUND: {
    error_id: 'CUSTOMER_00006',
    error_message_en: 'Customer not found',
    error_message_ko: '고객을 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_CUSTOMERS: {
    error_id: 'CUSTOMER_00007',
    error_message_en: 'Error while deleting multiple customers',
    error_message_ko: '여러 고객 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_CUSTOMERS: {
    error_id: 'CUSTOMER_00008',
    error_message_en: 'Error while filtering customers',
    error_message_ko: '고객 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CHECKING_CUSTOMER_EMAIL: {
    error_id: 'CUSTOMER_00009',
    error_message_en: 'Error while checking customer email',
    error_message_ko: '고객 업데이트 중 오류가 발생했습니다',
  },
  CONFIRM_PASSWORD_NOT_MATCH: {
    error_id: 'CUSTOMER_00010',
    error_message_en: 'Confirm password does not match',
    error_message_ko: '비밀번호 확인이 일치하지 않습니다',
  },
  CUSTOMER_EMAIL_ALREADY_EXIST: {
    error_id: 'CUSTOMER_00011',
    error_message_en: 'Customer email already exists',
    error_message_ko: '고객 이메일이 이미 존재합니다',
  },
  SEND_MAIL_FORGOT_PW: {
    error_id: 'AUTH_00012',
    error_message_en: 'Send email forgot pw Error',
    error_message_ko: '이메일이 존재하지 않습니다',
  },
  RESET_PW: {
    error_id: 'AUTH_00013',
    error_message_en: 'Reset pw Error',
    error_message_ko: '이메일이 존재하지 않습니다',
  },
  WRONG_CURRENT_PASSWORD_ERROR: {
    error_id: 'AUTH_00014',
    error_message_en: 'Wrong current password Error',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  WRONG_PASSWORD_BETWEEN_NEW_CONFIRM_ERROR: {
    error_id: 'AUTH_00015',
    error_message_en: 'New password and confirm password not match Error',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  GET_CUSTOMER_ERROR: {
    error_id: 'CUSTOMER_00016',
    error_message_en: 'Error while getting customer',
    error_message_ko: '고객 조회 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
