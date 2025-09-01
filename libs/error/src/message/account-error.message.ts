import { BaseError } from '../interface/base-error.interface';

export const AccountError = {
  ERROR_WHILE_GET_ACCOUNT: {
    error_id: 'ACCOUNT_00001',
    error_message_en: 'Error while getting account information',
    error_message_ko: '계정 정보를 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_ACCOUNT: {
    error_id: 'ACCOUNT_00002',
    error_message_en: 'Error while updating account information',
    error_message_ko: '계정 정보를 업데이트하는 중 오류가 발생했습니다',
  },
  ACCOUNT_NOT_FOUND: {
    error_id: 'ACCOUNT_00003',
    error_message_en: 'Account not found',
    error_message_ko: '계정을 찾을 수 없습니다',
  },
  INVALID_ACCOUNT_DATA: {
    error_id: 'ACCOUNT_00004',
    error_message_en: 'Invalid account data provided',
    error_message_ko: '제공된 계정 데이터가 유효하지 않습니다',
  },
  ERROR_WHILE_GET_CUSTOMER_PUBLIC_INFO: {
    error_id: 'ACCOUNT_00005',
    error_message_en: 'Error while getting customer public information',
    error_message_ko: '고객 공개 정보를 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_CUSTOMER_PUBLIC_INFO: {
    error_id: 'ACCOUNT_00006',
    error_message_en: 'Error while updating customer public information',
    error_message_ko: '고객 공개 정보를 업데이트하는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CHANGE_PASSWORD: {
    error_id: 'ACCOUNT_00007',
    error_message_en: 'Error while changing password',
    error_message_ko: '비밀번호 변경 중 오류가 발생했습니다',
  },
  INCORRECT_CURRENT_PASSWORD: {
    error_id: 'ACCOUNT_00008',
    error_message_en: 'Current password is incorrect',
    error_message_ko: '현재 비밀번호가 올바르지 않습니다',
  },
  NEW_PASSWORD_SAME_AS_OLD: {
    error_id: 'ACCOUNT_00009',
    error_message_en: 'New password must be different from current password',
    error_message_ko: '새 비밀번호는 현재 비밀번호와 달라야 합니다',
  },
  ERROR_WHILE_DELETE_ACCOUNT: {
    error_id: 'ACCOUNT_00010',
    error_message_en: 'Error while deleting account',
    error_message_ko: '계정 삭제 중 오류가 발생했습니다',
  },
  INCORRECT_PASSWORD_FOR_DELETION: {
    error_id: 'ACCOUNT_00011',
    error_message_en: 'Password is incorrect for account deletion',
    error_message_ko: '계정 삭제를 위한 비밀번호가 올바르지 않습니다',
  },
  INVALID_DELETION_CONFIRMATION: {
    error_id: 'ACCOUNT_00012',
    error_message_en: 'Invalid deletion confirmation text',
    error_message_ko: '삭제 확인 텍스트가 유효하지 않습니다',
  },
  ERROR_WHILE_CHECKING_ACCOUNT_EXISTENCE: {
    error_id: 'ACCOUNT_00013',
    error_message_en: 'Error while checking account existence',
    error_message_ko: '계정 존재 여부 확인 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CREATE_CUSTOMER_PUBLIC_INFO: {
    error_id: 'ACCOUNT_00014',
    error_message_en: 'Error while creating customer public information',
    error_message_ko: '고객 공개 정보 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CHECKING_CUSTOMER_PUBLIC_INFO_EXISTENCE: {
    error_id: 'ACCOUNT_00015',
    error_message_en: 'Error while checking customer public info existence',
    error_message_ko: '고객 공개 정보 존재 여부 확인 중 오류가 발생했습니다',
  },
  PASSWORD_INCORRECT: {
    error_id: 'ACCOUNT_00016',
    error_message_en: 'Password is incorrect',
    error_message_ko: '비밀번호가 올바르지 않습니다',
  },
  CONFIRM_PASSWORD_MISMATCH: {
    error_id: 'ACCOUNT_00017',
    error_message_en: 'Confirm password does not match new password',
    error_message_ko: '확인 비밀번호가 새 비밀번호와 일치하지 않습니다',
  },
  ERROR_WHILE_GET_ACCOUNT_PUBLIC_INFO: {
    error_id: 'ACCOUNT_00018',
    error_message_en: 'Error while getting account public information',
    error_message_ko: '계정 공개 정보를 가져오는 중 오류가 발생했습니다',
  },
  PUBLIC_INFO_NOT_FOUND: {
    error_id: 'ACCOUNT_00019',
    error_message_en: 'Public information not found for the account',
    error_message_ko: '계정에 대한 공개 정보를 찾을 수 없습니다',
  },
  ERROR_WHILE_FETCHING_CUSTOMER_PUBLIC_INFO: {
    error_id: 'ACCOUNT_00020',
    error_message_en: 'Error while fetching customer public information',
    error_message_ko: '고객 공개 정보를 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GETTING_CUSTOMER_PUBLIC_INFO_TRANSLATION: {
    error_id: 'ACCOUNT_00021',
    error_message_en: 'Error while getting customer public info translation',
    error_message_ko: '고객 공개 정보 번역을 가져오는 중 오류가 발생했습니다',
  },
  INVALID_RECOVERY_SESSION: {
    error_id: 'ACCOUNT_00022',
    error_message_en: 'Invalid recovery session',
    error_message_ko: '유효하지 않은 복구 세션입니다',
  },
  ERROR_WHILE_RECOVER_PASSWORD: {
    error_id: 'ACCOUNT_00023',
    error_message_en: 'Error while recovering password',
    error_message_ko: '비밀번호 복구 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
