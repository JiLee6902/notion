import { BaseError } from '../interface/base-error.interface';

export const ProfileError = {
  ERROR_WHILE_CREATE_PROFILE: {
    error_id: 'PROFILE_00001',
    error_message_en: 'Error while creating profile',
    error_message_ko: '프로필 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_PROFILE: {
    error_id: 'PROFILE_00002',
    error_message_en: 'Error while updating profile',
    error_message_ko: '프로필 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_PROFILE: {
    error_id: 'PROFILE_00003',
    error_message_en: 'Error while deleting profile',
    error_message_ko: '프로필 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_PROFILES: {
    error_id: 'PROFILE_00004',
    error_message_en: 'Error while finding profiles',
    error_message_ko: '프로필 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_PROFILE_BY_ID: {
    error_id: 'PROFILE_00005',
    error_message_en: 'Error while finding profile by ID',
    error_message_ko: 'ID로 프로필 검색 중 오류가 발생했습니다',
  },
  PROFILE_NOT_FOUND: {
    error_id: 'PROFILE_00006',
    error_message_en: 'Profile not found',
    error_message_ko: '프로필을 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_PROFILES: {
    error_id: 'PROFILE_00007',
    error_message_en: 'Error while deleting multiple profiles',
    error_message_ko: '여러 프로필 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_PROFILES: {
    error_id: 'PROFILE_00008',
    error_message_en: 'Error while filtering profiles',
    error_message_ko: '프로필 필터링 중 오류가 발생했습니다',
  },
  PROFILE_WAS_NOT_PURCHASED: {
    error_id: 'PROFILE_00009',
    error_message_en: 'Profile was not purchased',
    error_message_ko: '프로필이 구매되지 않았습니다',
  },
  ERROR_WHILE_UPDATE_PROFILE_TRANSLATIONS: {
    error_id: 'PROFILE_00010',
    error_message_en: 'Error while updating profile translations',
    error_message_ko: '프로필 번역 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_PROFILE_TRANSLATION_BY_ID_AND_LANGUAGE: {
    error_id: 'PROFILE_00011',
    error_message_en:
      'Error while finding profile translation by ID and language',
    error_message_ko: 'ID 및 언어로 프로필 번역 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CREATE_PROFILE_TRANSLATIONS: {
    error_id: 'PROFILE_00012',
    error_message_en: 'Error while creating profile translations',
    error_message_ko: '프로필 번역 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_PURCHASED_PROFILES: {
    error_id: 'PROFILE_00013',
    error_message_en: 'Error while getting purchased profiles',
    error_message_ko: '구매한 프로필 검색 중 오류가 발생했습니다',
  },
  PROFILE_TRANSLATION_NOT_FOUND: {
    error_id: 'PROFILE_00014',
    error_message_en: 'Profile translation not found',
    error_message_ko: '프로필 번역을 찾을 수 없습니다',
  },
  ERROR_WHILE_GETTING_PROFILE_PREVIEW: {
    error_id: 'PROFILE_00015',
    error_message_en: 'Error while getting profile preview',
    error_message_ko: '프로필 미리보기 가져오는 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
