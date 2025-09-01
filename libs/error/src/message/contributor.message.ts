import { BaseError } from '../interface';

export const ContributorError = {
  CONTRIBUTOR_FETCH_ERROR: {
    error_id: 'CONTRIBUTOR_00001',
    error_message_en: 'Error while fetching contributors',
    error_message_ko: '기여자 목록을 가져오는 중 오류가 발생했습니다.',
  },
  CONTRIBUTOR_NOT_FOUND: {
    error_id: 'CONTRIBUTOR_00002',
    error_message_en: 'Contributor not found',
    error_message_ko: '기여자를 찾을 수 없습니다.',
  },
  CONTRIBUTOR_CREATE_ERROR: {
    error_id: 'CONTRIBUTOR_00003',
    error_message_en: 'Error while creating contributor',
    error_message_ko: '기여자를 생성하는 중 오류가 발생했습니다.',
  },
  CONTRIBUTOR_UPDATE_ERROR: {
    error_id: 'CONTRIBUTOR_00004',
    error_message_en: 'Error while updating contributor',
    error_message_ko: '기여자를 수정하는 중 오류가 발생했습니다.',
  },
  CONTRIBUTOR_DELETE_ERROR: {
    error_id: 'CONTRIBUTOR_00005',
    error_message_en: 'Error while deleting contributor',
    error_message_ko: '기여자를 삭제하는 중 오류가 발생했습니다.',
  },
  CONTRIBUTOR_GET_BY_ID_FAIL: {
    error_id: 'CONTRIBUTOR_00006',
    error_message_en: 'Error while fetching contributor by ID',
    error_message_ko: 'ID로 기여자를 가져오는 중 오류가 발생했습니다.',
  },
  CONTRIBUTOR_FETCH_BY_ID_FAIL: {
    error_id: 'CONTRIBUTOR_00007',
    error_message_en: 'Failed to fetch contributor by ID',
    error_message_ko: 'ID로 기여자 정보를 가져오지 못했습니다.',
  },
} satisfies Record<string, BaseError>;
