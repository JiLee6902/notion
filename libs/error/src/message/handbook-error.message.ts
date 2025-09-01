import { BaseError } from '../interface/base-error.interface';

export const HandbookError = {
  ERROR_WHILE_CREATE_HANDBOOK: {
    error_id: 'HANDBOOK_00001',
    error_message_en: 'Error while creating handbook',
    error_message_ko: '핸드북 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_HANDBOOK: {
    error_id: 'HANDBOOK_00002',
    error_message_en: 'Error while updating handbook',
    error_message_ko: '핸드북 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_HANDBOOK: {
    error_id: 'HANDBOOK_00003',
    error_message_en: 'Error while deleting handbook',
    error_message_ko: '핸드북 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_HANDBOOKS: {
    error_id: 'HANDBOOK_00004',
    error_message_en: 'Error while finding handbooks',
    error_message_ko: '핸드북 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_HANDBOOK_BY_ID: {
    error_id: 'HANDBOOK_00005',
    error_message_en: 'Error while finding handbook by ID',
    error_message_ko: 'ID로 핸드북 검색 중 오류가 발생했습니다',
  },
  HANDBOOK_NOT_FOUND: {
    error_id: 'HANDBOOK_00006',
    error_message_en: 'Handbook not found',
    error_message_ko: '핸드북을 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_HANDBOOKS: {
    error_id: 'HANDBOOK_00007',
    error_message_en: 'Error while deleting multiple handbooks',
    error_message_ko: '여러 핸드북 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_HANDBOOKS: {
    error_id: 'HANDBOOK_00008',
    error_message_en: 'Error while filtering handbooks',
    error_message_ko: '핸드북 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_HANDBOOK_TRANSLATIONS: {
    error_id: 'HANDBOOK_00009',
    error_message_en: 'Error while updating handbook translations',
    error_message_ko: '핸드북 번역 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CREATE_HANDBOOK_TRANSLATIONS: {
    error_id: 'HANDBOOK_00010',
    error_message_en: 'Error while creating handbook translations',
    error_message_ko: '핸드북 번역 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_HANDBOOK_TRANSLATION_BY_ID: {
    error_id: 'HANDBOOK_00011',
    error_message_en: 'Error while finding handbook translation by ID',
    error_message_ko: 'ID로 핸드북 번역 검색 중 오류가 발생했습니다',
  },
  HANDBOOK_TYPE_ALREADY_ACTIVE: {
    error_id: 'HANDBOOK_00012',
    error_message_en: 'A handbook with this type is already exists',
    error_message_ko: '이 유형의 핸드북이 이미 활성화되어 있습니다',
  },
  ERROR_WHILE_GET_PICKED_HANDBOOK: {
    error_id: 'HANDBOOK_00013',
    error_message_en: 'Error while getting picked handbooks',
    error_message_ko: '선택된 핸드북을 가져오는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DISABLE_OTHER_PICKED: {
    error_id: 'HANDBOOK_00014',
    error_message_en: 'Error while disabling other picked handbooks',
    error_message_ko:
      '다른 선택된 핸드북을 비활성화하는 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
