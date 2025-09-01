import { BaseError } from '../interface/base-error.interface';

export const AdvertisementError = {
  FETCH_ERROR: {
    error_id: 'ADS_00001',
    error_message_en: 'Error while fetch advertisement',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  UPDATE_ERROR: {
    error_id: 'ADS_00002',
    error_message_en: 'Update advertisement Error',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  DELETE_ERROR: {
    error_id: 'ADS_00003',
    error_message_en: 'Delete advertisement Error',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  CREATE_ERROR: {
    error_id: 'ADS_00004',
    error_message_en: 'Create advertisement Error',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  ADS_NOT_EXIST: {
    error_id: 'ADS_00006',
    error_message_en: 'Not exist advertisement',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  FETCH_ALL_ERROR: {
    error_id: 'ADS_00007',
    error_message_en: 'Fetch all advertisement Error',
    error_message_ko: '이메일이 존재하지 않습니다',
  },
  ADS_ALREADY_EXIST: {
    error_id: 'ADS_00008',
    error_message_en: 'Already exist advertisement',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  FETCH_ADS_THREE_ERROR: {
    error_id: 'ADS_00009',
    error_message_en: 'Fetch all advertisement Error',
    error_message_ko: '이메일이 존재하지 않습니다',
  },
  ARRAY_NOT_ENOUGH_ELEMENTS: {
    error_id: 'ADS_00010',
    error_message_en: 'The array must contain at least 3 elements',
    error_message_ko: '배열에는 최소 3개의 요소가 있어야 합니다',
  },
  NUMBER: {
    error_id: 'ADS_00010',
    error_message_en: 'The array must contain at least 3 elements',
    error_message_ko: '배열에는 최소 3개의 요소가 있어야 합니다',
  },
  NUMBER_NOT_LARGER_THAN_MAX: {
    error_id: 'ADS_00011',
    error_message_en: 'The number must not be larger than the maximum allowed',
    error_message_ko: '숫자는 허용된 최대값보다 클 수 없습니다',
  },
  ERROR_OCCUR_WHEN_GET_AD_BY_TYPE_AND_NUMBER: {
    error_id: 'ADS_00012',
    error_message_en:
      'Error occurred when getting advertisement by type and number',
    error_message_ko: '유형과 개수로 광고를 가져오는 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
