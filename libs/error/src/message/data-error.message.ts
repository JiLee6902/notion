import { BaseError } from '../interface/base-error.interface';

export const DataError = {
  VALIDATION_ERROR: {
    error_id: 'DATA_00001',
    error_message_en: 'Validation error',
    error_message_ko: '유효성 검사 오류',
  },
  SESSION_ID_INVALID: {
    error_id: 'DATA_00024',
    error_message_en: 'Invalid session ID',
    error_message_ko: '유효하지 않은 세션 ID',
  },
  INVALID_STRING_REQUIRED: {
    error_id: 'DATA_00002',
    error_message_en: 'The field is required',
    error_message_ko: '필드가 필요합니다',
  },
  INVALID_STRING_MIN_LENGTH: {
    error_id: 'DATA_00003',
    error_message_en: 'The field must be at least {min} characters long',
    error_message_ko: '필드는 최소 {min}자 이상이어야 합니다',
  },
  INVALID_STRING_MAX_LENGTH: {
    error_id: 'DATA_00004',
    error_message_en: 'The field must be at most {max} characters long',
    error_message_ko: '필드는 최대 {max}자 이상이어야 합니다',
  },
  INVALID_NUMBER_REQUIRED: {
    error_id: 'DATA_00005',
    error_message_en: 'The field is required',
    error_message_ko: '필드가 필요합니다',
  },
  INVALID_NUMBER_OPTIONAL: {
    error_id: 'DATA_00006',
    error_message_en: 'The field must be a number',
    error_message_ko: '필드는 숫자여야 합니다',
  },
  INVALID_NUMBER_MIN_VALUE: {
    error_id: 'DATA_00007',
    error_message_en: 'The field must be at least {min}',
    error_message_ko: '필드는 최소 {min}이어야 합니다',
  },
  INVALID_NUMBER_MAX_VALUE: {
    error_id: 'DATA_00008',
    error_message_en: 'The field must be at most {max}',
    error_message_ko: '필드는 최대 {max}이어야 합니다',
  },
  EMAIL_REQUIRED: {
    error_id: 'DATA_00009',
    error_message_en: 'The field is required',
    error_message_ko: '필드가 필요합니다',
  },
  INVALID_EMAIL_FORMAT: {
    error_id: 'DATA_00010',
    error_message_en: 'Invalid email format',
    error_message_ko: '잘못된 이메일 형식',
  },
  PASSWORD_REQUIRED: {
    error_id: 'DATA_00011',
    error_message_en: 'The field is required',
    error_message_ko: '필드가 필요합니다',
  },
  INVALID_PASSWORD_FORMAT: {
    error_id: 'DATA_00012',
    error_message_en: 'Invalid password format',
    error_message_ko: '잘못된 패스워드 형식',
  },
  PASSWORD_TOO_WEAK: {
    error_id: 'DATA_00013',
    error_message_en: 'Password is too weak',
    error_message_ko: '패스워드는 차측한 이야이야 합니다',
  },
  PASSWORD_TOO_SHORT: {
    error_id: 'DATA_00014',
    error_message_en: 'Password is too short',
    error_message_ko: '패스워드는 너무 짧습니다',
  },
  PASSWORD_TOO_LONG: {
    error_id: 'DATA_00015',
    error_message_en: 'Password is too long',
    error_message_ko: '패스워드는 너무 깁니다',
  },
  PASSWORD_MISSING_SPECIAL_CHAR: {
    error_id: 'DATA_00016',
    error_message_en: 'Password is missing special characters',
    error_message_ko: '패스워드는 전문자가 없습니다',
  },
  REFRESH_TOKEN_REQUIRED: {
    error_id: 'DATA_00017',
    error_message_en: 'Refresh token is required',
    error_message_ko: '리프렉키는 필요합니다',
  },
  PHONE_NUMBER_REQUIRED: {
    error_id: 'DATA_00018',
    error_message_en: 'The field phone number is required',
    error_message_ko: '필드 전화번호가 필요합니다',
  },
  FULL_NAME_REQUIRED: {
    error_id: 'DATA_00019',
    error_message_en: 'The field full name is required',
    error_message_ko: '필드 전체 이름이 필요합니다',
  },
  PHONE_NATIONAL_REQUIRED: {
    error_id: 'DATA_00020',
    error_message_en: 'The field phone national is required',
    error_message_ko: '필드 전화 국가가 필요합니다',
  },
  HANDBOOK_TITLE_REQUIRED: {
    error_id: 'DATA_00021',
    error_message_en: 'The field title is required',
    error_message_ko: '필드 제목이 필요합니다',
  },
  HANDBOOK_CONTENT_REQUIRED: {
    error_id: 'DATA_00022',
    error_message_en: 'The field content is required',
    error_message_ko: '필드 내용이 필요합니다',
  },
  HANDBOOK_DESCRIPTION_REQUIRED: {
    error_id: 'DATA_00023',
    error_message_en: 'The field description is required',
    error_message_ko: '필드 설명이 필요합니다',
  },
  PROFILE_TITLE_REQUIRED: {
    error_id: 'DATA_00024',
    error_message_en: 'The field profile title is required',
    error_message_ko: '필드 프로필 제목이 필요합니다',
  },
  PROFILE_DESCRIPTION_REQUIRED: {
    error_id: 'DATA_00025',
    error_message_en: 'The field profile description is required',
    error_message_ko: '필드 프로필 설명이 필요합니다',
  },
  PROFILE_CONTENT_REQUIRED: {
    error_id: 'DATA_00026',
    error_message_en: 'The field profile content is required',
    error_message_ko: '필드 프로필 내용이 필요합니다',
  },
  PROFILE_PRICE_REQUIRED: {
    error_id: 'DATA_00027',
    error_message_en: 'The field profile price is required',
    error_message_ko: '필드 프로필 가격이 필요합니다',
  },
  PROFILE_INTRODUCTION_INFO_INTRODUCTION_REQUIRED: {
    error_id: 'DATA_00028',
    error_message_en: 'The field profile introduction is required',
    error_message_ko: '필드 프로필 소개가 필요합니다',
  },
  PROFILE_INTRODUCTION_INFO_LOGO_AND_SYMBOL_REQUIRED: {
    error_id: 'DATA_00029',
    error_message_en: 'The field profile logo and symbol is required',
    error_message_ko: '필드 프로필 로고와 심볼이 필요합니다',
  },
  PROFILE_INTRODUCTION_INFO_SPECIALIES_AND_CHARACTERISTIC_REQUIRED: {
    error_id: 'DATA_00030',
    error_message_en:
      'The field profile specialies and characteristic is required',
    error_message_ko: '필드 프로필 전문과 특성이 필요합니다',
  },
  PROFILE_DETAIL_INFO_ASSOCIATED_ORGANIZATION_REQUIRED: {
    error_id: 'DATA_00031',
    error_message_en: 'The field profile associated organization is required',
    error_message_ko: '필드 프로필 관련 조직이 필요합니다',
  },
  PROFILE_DETAIL_INFO_INFO_SOURCE_AND_ACKNOWLEDGEMENT_REQUIRED: {
    error_id: 'DATA_00032',
    error_message_en:
      'The field profile info source and acknowledgement is required',
    error_message_ko: '필드 프로필 정보 출처와 인정이 필요합니다',
  },
  PROFILE_DETAIL_INFO_FURTHER_READING_REQUIRED: {
    error_id: 'DATA_00033',
    error_message_en: 'The field profile further reading is required',
    error_message_ko: '필드 프로필 추가 읽기가 필요합니다',
  },
  PROFILE_FURTHER_INFO_ASSOCIATED_ORGANIZATION_REQUIRED: {
    error_id: 'DATA_00034',
    error_message_en:
      'The field is profile further info associated organization is required',
    error_message_ko: '필드 프로필 추가 정보 관련 조직이 필요합니다',
  },
  PROFILE_FURTHER_INFO_INFO_SOURCE_AND_ACKNOWLEDGEMENT_REQUIRED: {
    error_id: 'DATA_00035',
    error_message_en:
      'The field profile further info info source and acknowledgement is required',
    error_message_ko: '필드 프로필 추가 정보 정보 출처와 인정이 필요합니다',
  },
  PROFILE_FURTHER_INFO_FURTHER_READING_REQUIRED: {
    error_id: 'DATA_00036',
    error_message_en:
      'The field profile further info further reading is required',
    error_message_ko: '필드 프로필 추가 정보 추가 읽기가 필요합니다',
  },
  GLOSSARY_TITLE_REQUIRED: {
    error_id: 'DATA_00037',
    error_message_en: 'The field glossary title is required',
    error_message_ko: '필드용어집 제목이 필요합니다',
  },
  GLOSSARY_DESCRIPTION_REQUIRED: {
    error_id: 'DATA_00038',
    error_message_en: 'The field glossary description is required',
    error_message_ko: '필드용어집 설명이 필요합니다',
  },
  BIRTH_DATE_REQUIRED: {
    error_id: 'DATA_00039',
    error_message_en: 'The field birth date is required',
    error_message_ko: '필드 생년월일이 필요합니다',
  },
  PRODUCT_ID_REQUIRED: {
    error_id: 'DATA_00040',
    error_message_en: 'The field product ID is required',
    error_message_ko: '필드 제품 ID가 필요합니다',
  },
  MIN_PRODUCT_QUANTITY_MUST_BE_POSITIVE: {
    error_id: 'DATA_00041',
    error_message_en: 'The field min product quantity must be positive',
    error_message_ko: '필드 최소 제품 수량은 양수여야 합니다',
  },
  CUSTOMER_NAME_REQUIRED: {
    error_id: 'DATA_00042',
    error_message_en: 'The field customer name is required',
    error_message_ko: '필드 고객 이름이 필요합니다',
  },
  FAMILY_NAME_REQUIRED: {
    error_id: 'DATA_00043',
    error_message_en: 'The field family name is required',
    error_message_ko: '필드 가족 이름이 필요합니다',
  },
  GIVEN_NAME_REQUIRED: {
    error_id: 'DATA_00044',
    error_message_en: 'The field given name is required',
    error_message_ko: '필드 이름이 필요합니다',
  },
  CUSTOMER_USERNAME_REQUIRED: {
    error_id: 'DATA_00045',
    error_message_en: 'The field username is required',
    error_message_ko: '필드 사용자 이름이 필요합니다',
  },
  HANDBOOK_SUBTITLE_REQUIRED: {
    error_id: 'DATA_00046',
    error_message_en: 'The field subtitle is required',
    error_message_ko: '필드 부제목이 필요합니다',
  },
} satisfies Record<string, BaseError>;
