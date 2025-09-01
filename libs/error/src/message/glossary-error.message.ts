import { BaseError } from '../interface/base-error.interface';

export const GlossaryError = {
  ERROR_WHILE_CREATE_GLOSSARY: {
    error_id: 'GLOSSARY_00001',
    error_message_en: 'Error while creating glossary',
    error_message_ko: '용어집 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_GLOSSARY: {
    error_id: 'GLOSSARY_00002',
    error_message_en: 'Error while updating glossary',
    error_message_ko: '용어집 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_GLOSSARY: {
    error_id: 'GLOSSARY_00003',
    error_message_en: 'Error while deleting glossary',
    error_message_ko: '용어집 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_GLOSSARYS: {
    error_id: 'GLOSSARY_00004',
    error_message_en: 'Error while finding glossaries',
    error_message_ko: '용어집 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_GLOSSARY_BY_ID: {
    error_id: 'GLOSSARY_00005',
    error_message_en: 'Error while finding glossary by ID',
    error_message_ko: 'ID로 용어집 검색 중 오류가 발생했습니다',
  },
  GLOSSARY_NOT_FOUND: {
    error_id: 'GLOSSARY_00006',
    error_message_en: 'Glossary not found',
    error_message_ko: '용어집을 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_GLOSSARYS: {
    error_id: 'GLOSSARY_00007',
    error_message_en: 'Error while deleting multiple glossaries',
    error_message_ko: '여러 용어집 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_GLOSSARYS: {
    error_id: 'GLOSSARY_00008',
    error_message_en: 'Error while filtering glossaries',
    error_message_ko: '용어집 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DISABLE_WORDS_OF_THE_DAY: {
    error_id: 'GLOSSARY_00009',
    error_message_en: 'Error while disabling words of the day',
    error_message_ko: 'WORDS OF THE DAY 불확인 중 오류가 발생했습니다',
  },
  ERROR_WHILE_SETTING_GLOSSARY_WOD_OPTION: {
    error_id: 'GLOSSARY_00010',
    error_message_en: 'Error while setting glossary WOD option',
    error_message_ko: '용어집 WOD 옵션 설정 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GETTING_RANDOM_GLOSSARY_FOR_WOD: {
    error_id: 'GLOSSARY_00011',
    error_message_en: 'Error while getting random glossary for WOD',
    error_message_ko: 'WOD를 위한 무작위 용어집 검색 중 오류가 발생했습니다',
  },
  NO_GLOSSARY_FOR_WOD: {
    error_id: 'GLOSSARY_00012',
    error_message_en: 'No glossary available for WOD',
    error_message_ko: 'WOD에 사용할 수 있는 용어집이 없습니다',
  },
  ERROR_WHILE_SET_WORD_OF_THE_DAY: {
    error_id: 'GLOSSARY_00013',
    error_message_en: 'Error while setting word of the day',
    error_message_ko: '오늘의 단어 설정 중 오류가 발생했습니다',
  },
  GLOSSARY_ID_REQUIRED_FOR_PICK_OPTION: {
    error_id: 'GLOSSARY_00014',
    error_message_en: 'Glossary ID is required for pick option',
    error_message_ko: '선택 옵션에 용어집 ID가 필요합니다',
  },
  ERROR_WHILE_SETTING_RANDOM_GLOSSARY_WOD: {
    error_id: 'GLOSSARY_00015',
    error_message_en: 'Error while setting random glossary for WOD',
    error_message_ko: 'WOD를 위한 무작위 용어집 설정 중 오류가 발생했습니다',
  },
  ERROR_WHILE_SETTING_PICKED_GLOSSARY_WOD: {
    error_id: 'GLOSSARY_00016',
    error_message_en: 'Error while setting picked glossary for WOD',
    error_message_ko: 'WOD를 위한 선택된 용어집 설정 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GETTING_GLOSSARY_WOD_OPTION: {
    error_id: 'GLOSSARY_00017',
    error_message_en: 'Error while getting glossary WOD option',
    error_message_ko: '용어집 WOD 옵션 검색 중 오류가 발생했습니다',
  },
  GLOSSARY_WOD_SETTING_NOT_FOUND: {
    error_id: 'GLOSSARY_00018',
    error_message_en: 'Glossary WOD setting not found',
    error_message_ko: '용어집 WOD 설정을 찾을 수 없습니다',
  },
  ERROR_WHILE_CREATING_GLOSSARY_WOD_OPTION: {
    error_id: 'GLOSSARY_00019',
    error_message_en: 'Error while creating glossary WOD option',
    error_message_ko: '용어집 WOD 옵션 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATING_GLOSSARY_WOD_OPTION: {
    error_id: 'GLOSSARY_00020',
    error_message_en: 'Error while updating glossary WOD option',
    error_message_ko: '용어집 WOD 옵션 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_GLOSSARY_TRANSLATIONS: {
    error_id: 'GLOSSARY_00021',
    error_message_en: 'Error while updating glossary translations',
    error_message_ko: '용어집 번역 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CREATE_GLOSSARY_TRANSLATIONS: {
    error_id: 'GLOSSARY_00022',
    error_message_en: 'Error while creating glossary translations',
    error_message_ko: '용어집 번역 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_GLOSSARY_TRANSLATION_BY_ID_AND_LANGUAGE: {
    error_id: 'GLOSSARY_00023',
    error_message_en:
      'Error while finding glossary translation by ID and language',
    error_message_ko: 'ID 및 언어로 용어집 번역 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_BOOKMARK_GLOSSARY: {
    error_id: 'GLOSSARY_00024',
    error_message_en: 'Error while bookmarking glossary',
    error_message_ko: '용어집 북마크 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REMOVE_GLOSSARY_BOOKMARK: {
    error_id: 'GLOSSARY_00025',
    error_message_en: 'Error while removing glossary bookmark',
    error_message_ko: '용어집 북마크 제거 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_CUSTOMER_GLOSSARY_BOOKMARKS: {
    error_id: 'GLOSSARY_00026',
    error_message_en: 'Error while getting customer glossary bookmarks',
    error_message_ko: '고객 용어집 북마크 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CHECK_GLOSSARY_BOOKMARK: {
    error_id: 'GLOSSARY_00027',
    error_message_en: 'Error while checking if glossary is bookmarked',
    error_message_ko: '용어집 북마크 확인 중 오류가 발생했습니다',
  },
  GLOSSARY_BOOKMARK_NOT_FOUND: {
    error_id: 'GLOSSARY_00028',
    error_message_en: 'Glossary bookmark not found',
    error_message_ko: '용어집 북마크를 찾을 수 없습니다',
  },
  ERROR_WHILE_CHECK_GLOSSARY_EXISTS: {
    error_id: 'GLOSSARY_00029',
    error_message_en: 'Error while checking if glossary exists',
    error_message_ko: '용어집 존재 여부 확인 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CHECK_GLOSSARY_BOOKMARKED: {
    error_id: 'GLOSSARY_00030',
    error_message_en: 'Error while checking if glossary is bookmarked',
    error_message_ko: '용어집 북마크 여부 확인 중 오류가 발생했습니다',
  },
  GLOSSARY_ALREADY_BOOKMARKED: {
    error_id: 'GLOSSARY_00031',
    error_message_en: 'Glossary is already bookmarked',
    error_message_ko: '용어집이 이미 북마크되어 있습니다',
  },
  GLOSSARY_NOT_BOOKMARKED: {
    error_id: 'GLOSSARY_00032',
    error_message_en: 'Glossary is not bookmarked',
    error_message_ko: '용어집이 북마크되어 있지 않습니다',
  },
  ERROR_WHILE_GET_BOOKMARKED_GLOSSARIES: {
    error_id: 'GLOSSARY_00033',
    error_message_en: 'Error while getting bookmarked glossaries',
    error_message_ko: '북마크된 용어집 검색 중 오류가 발생했습니다',
  },
  WORD_OF_THE_DAY_NOT_FOUND: {
    error_id: 'GLOSSARY_00034',
    error_message_en: 'Word of the day not found',
    error_message_ko: '오늘의 단어를 찾을 수 없습니다',
  },
  ERROR_WHILE_FIND_WORD_OF_THE_DAY: {
    error_id: 'GLOSSARY_00035',
    error_message_en: 'Error while finding word of the day',
    error_message_ko: '오늘의 단어 검색 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
