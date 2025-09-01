import { BaseError } from '../interface/base-error.interface';

export const TokenError = {
  ACCESS_TOKEN_REQUIRED: {
    error_id: 'TOKEN_00001',
    error_message_en: 'Access token is required',
    error_message_ko: '액세스 토큰은 필수입니다',
  },
  INVALID_ACCESS_TOKEN: {
    error_id: 'TOKEN_00002',
    error_message_en: 'Invalid access token',
    error_message_ko: '잘못된 액세스 토큰입니다',
  },
  INVALID_REFRESH_TOKEN: {
    error_id: 'TOKEN_00003',
    error_message_en: 'Invalid refresh token',
    error_message_ko: '잘못된 리프레시 토큰입니다',
  },
  EXPIRED_ACCESS_TOKEN: {
    error_id: 'TOKEN_00004',
    error_message_en: 'Expired access token',
    error_message_ko: '만료된 액세스 토큰입니다',
  },
  EXPIRED_REFRESH_TOKEN: {
    error_id: 'TOKEN_00005',
    error_message_en: 'Expired refresh token',
    error_message_ko: '만료된 리프레시 토큰입니다',
  },
  ERROR_WHILE_CHECKING_TOKEN: {
    error_id: 'TOKEN_00006',
    error_message_en: 'Error while checking token',
    error_message_ko: '토큰 확인 중 오류가 발생했습니다',
  },
  INVALID_TEMP_TOKEN: {
    error_id: 'TOKEN_00007',
    error_message_en: 'Invalid temp token',
    error_message_ko: '잘못된 임시 토큰입니다',
  },
  EXPIRED_TEMP_TOKEN: {
    error_id: 'TOKEN_00008',
    error_message_en: 'Expired temp token',
    error_message_ko: '만료된 임시 토큰입니다',
  },
  CAN_NOT_GENERATE: {
    error_id: 'TOKEN_00009',
    error_message_en: 'Can not generate token',
    error_message_ko: '토큰을 생성할 수 없습니다',
  },
  ERROR_WHILE_GENERATE_ACCESS_TOKEN: {
    error_id: 'TOKEN_00010',
    error_message_en: 'Error while generating access token',
    error_message_ko: '액세스 토큰 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GENERATE_REFRESH_TOKEN: {
    error_id: 'TOKEN_00011',
    error_message_en: 'Error while generating refresh token',
    error_message_ko: '리프레시 토큰 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_TOKEN: {
    error_id: 'TOKEN_00012',
    error_message_en: 'Error while finding token',
    error_message_ko: '토큰 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REVOKE_TOKEN: {
    error_id: 'TOKEN_00013',
    error_message_en: 'Error while revoking token',
    error_message_ko: '토큰 취소 중 오류가 발생했습니다',
  },
  ERROR_WHILE_VALIDATE_TOKEN: {
    error_id: 'TOKEN_00014',
    error_message_en: 'Error while validating token',
    error_message_ko: '토큰 검증 중 오류가 발생했습니다',
  },
  TOKEN_NOT_MATCH: {
    error_id: 'TOKEN_00015',
    error_message_en: 'Token does not belong to any user',
    error_message_ko: '토큰 검증 중 오류가 발생했습니다',
  },
  ERROR_SAVE_TOKEN: {
    error_id: 'TOKEN_00016',
    error_message_en: 'Save token error',
    error_message_ko: '토큰 검증 중 오류가 발생했습니다',
  },
  ERROR_UPDATE_TOKEN: {
    error_id: 'TOKEN_00017',
    error_message_en: 'Update token error',
    error_message_ko: '토큰 검증 중 오류가 발생했습니다',
  },
  ERROR_DELETE_TOKEN: {
    error_id: 'TOKEN_00018',
    error_message_en: 'Delete token error',
    error_message_ko: '토큰 검증 중 오류가 발생했습니다',
  },
  ERROR_FIND_TOKEN: {
    error_id: 'TOKEN_00018',
    error_message_en: 'File token error',
    error_message_ko: '토큰 검증 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
