import { BaseError } from '../interface/base-error.interface';

export const RepositoryError = {
  ERROR_WHILE_CREATE_REPOSITORY: {
    error_id: 'REPOSITORY_00001',
    error_message_en: 'Error while creating repository',
    error_message_ko: '저장소 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_REPOSITORY: {
    error_id: 'REPOSITORY_00002',
    error_message_en: 'Error while updating repository',
    error_message_ko: '저장소 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_REPOSITORY: {
    error_id: 'REPOSITORY_00003',
    error_message_en: 'Error while deleting repository',
    error_message_ko: '저장소 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_REPOSITORIES: {
    error_id: 'REPOSITORY_00004',
    error_message_en: 'Error while finding repositories',
    error_message_ko: '저장소 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_REPOSITORY_BY_ID: {
    error_id: 'REPOSITORY_00005',
    error_message_en: 'Error while finding repository by ID',
    error_message_ko: 'ID로 저장소 검색 중 오류가 발생했습니다',
  },
  REPOSITORY_NOT_FOUND: {
    error_id: 'REPOSITORY_00006',
    error_message_en: 'Repository not found',
    error_message_ko: '저장소를 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_REPOSITORIES: {
    error_id: 'REPOSITORY_00007',
    error_message_en: 'Error while deleting multiple repositories',
    error_message_ko: '여러 저장소 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_REPOSITORIES: {
    error_id: 'REPOSITORY_00008',
    error_message_en: 'Error while filtering repositories',
    error_message_ko: '저장소 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_REPOSITORY_LATEST: {
    error_id: 'REPOSITORY_00009',
    error_message_en: 'Error while finding the latest repository',
    error_message_ko: '최신 저장소를 찾는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CHECK_REPOSITORY_BOOKMARKED: {
    error_id: 'REPOSITORY_00010',
    error_message_en: 'Error while checking if repository is bookmarked',
    error_message_ko: '저장소 즐겨찾기 여부 확인 중 오류가 발생했습니다',
  },
  ERROR_WHILE_BOOKMARK_REPOSITORY: {
    error_id: 'REPOSITORY_00011',
    error_message_en: 'Error while bookmarking repository',
    error_message_ko: '저장소를 즐겨찾기에 추가하는 중 오류가 발생했습니다',
  },
  REPOSITORY_NOT_BOOKMARKED: {
    error_id: 'REPOSITORY_00014',
    error_message_en: 'Repository is not bookmarked',
    error_message_ko: '저장소가 즐겨찾기에 추가되어 있지 않습니다',
  },

  REPOSITORY_BOOKMARK_NOT_FOUND: {
    error_id: 'REPOSITORY_00015',
    error_message_en: 'Repository bookmark not found',
    error_message_ko: '저장소 즐겨찾기를 찾을 수 없습니다',
  },

  ERROR_WHILE_REMOVE_REPOSITORY_BOOKMARK: {
    error_id: 'REPOSITORY_00016',
    error_message_en: 'Error while removing repository bookmark',
    error_message_ko: '저장소 즐겨찾기를 제거하는 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_BOOKMARKED_REPOSITORIES: {
    error_id: 'REPOSITORY_00017',
    error_message_en: 'Error while retrieving bookmarked repositories',
    error_message_ko: '즐겨찾기한 저장소를 불러오는 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
