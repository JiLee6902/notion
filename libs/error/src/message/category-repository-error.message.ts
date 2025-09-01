import { BaseError } from '../interface/base-error.interface';

export const CategoryRepositoryError = {
  ERROR_WHILE_CREATE_CATEGORY_REPOSITORY: {
    error_id: 'CATEGORY_REPOSITORY_00001',
    error_message_en: 'Error while creating category repository',
    error_message_ko: '카테고리 저장소 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_CATEGORY_REPOSITORY: {
    error_id: 'CATEGORY_REPOSITORY_00002',
    error_message_en: 'Error while updating category repository',
    error_message_ko: '카테고리 저장소 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_CATEGORY_REPOSITORY: {
    error_id: 'CATEGORY_REPOSITORY_00003',
    error_message_en: 'Error while deleting category repository',
    error_message_ko: '카테고리 저장소 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_REPOSITORIES: {
    error_id: 'CATEGORY_REPOSITORY_00004',
    error_message_en: 'Error while finding category repositories',
    error_message_ko: '카테고리 저장소 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_REPOSITORY_BY_ID: {
    error_id: 'CATEGORY_REPOSITORY_00005',
    error_message_en: 'Error while finding category repository by ID',
    error_message_ko: 'ID로 카테고리 저장소 검색 중 오류가 발생했습니다',
  },
  CATEGORY_REPOSITORY_NOT_FOUND: {
    error_id: 'CATEGORY_REPOSITORY_00006',
    error_message_en: 'Category repository not found',
    error_message_ko: '카테고리 저장소를 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_CATEGORY_REPOSITORIES: {
    error_id: 'CATEGORY_REPOSITORY_00007',
    error_message_en: 'Error while deleting multiple category repositories',
    error_message_ko: '여러 카테고리 저장소 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_CATEGORY_REPOSITORIES: {
    error_id: 'CATEGORY_REPOSITORY_00008',
    error_message_en: 'Error while filtering category repositories',
    error_message_ko: '카테고리 저장소 필터링 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
