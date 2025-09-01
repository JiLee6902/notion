import { BaseError } from '../interface/base-error.interface';

export const CategoryArticleError = {
  ERROR_WHILE_CREATE_CATEGORY_ARTICLE: {
    error_id: 'CATEGORY_ARTICLE_00001',
    error_message_en: 'Error while creating category article',
    error_message_ko: '기사 카테고리 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_CATEGORY_ARTICLE: {
    error_id: 'CATEGORY_ARTICLE_00002',
    error_message_en: 'Error while updating category article',
    error_message_ko: '기사 카테고리 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_CATEGORY_ARTICLE: {
    error_id: 'CATEGORY_ARTICLE_00003',
    error_message_en: 'Error while deleting category article',
    error_message_ko: '기사 카테고리 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_ARTICLES: {
    error_id: 'CATEGORY_ARTICLE_00004',
    error_message_en: 'Error while finding category articles',
    error_message_ko: '기사 카테고리 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_ARTICLE_BY_ID: {
    error_id: 'CATEGORY_ARTICLE_00005',
    error_message_en: 'Error while finding category article by ID',
    error_message_ko: 'ID로 기사 카테고리 검색 중 오류가 발생했습니다',
  },
  CATEGORY_ARTICLE_NOT_FOUND: {
    error_id: 'CATEGORY_ARTICLE_00006',
    error_message_en: 'Category article not found',
    error_message_ko: '기사 카테고리를 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_CATEGORY_ARTICLES: {
    error_id: 'CATEGORY_ARTICLE_00007',
    error_message_en: 'Error while deleting multiple category articles',
    error_message_ko: '여러 기사 카테고리 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_CATEGORY_ARTICLES: {
    error_id: 'CATEGORY_ARTICLE_00008',
    error_message_en: 'Error while filtering category articles',
    error_message_ko: '기사 카테고리 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATE_BY_NAMES: {
    error_id: 'CATEGORY_ARTICLE_00009',
    error_message_en: 'Error already exist with this info',
    error_message_ko: '기사 카테고리 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_ALL_CATEGORY_ARTICLE: {
    error_id: 'CATEGORY_ARTICLE_00010',
    error_message_en: 'Error while getting all category articles',
    error_message_ko: '카테고리 기사 전체 조회 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_CATEGORY_ARTICLE_BY_ID: {
    error_id: 'CATEGORY_ARTICLE_00011',
    error_message_en: 'Error while getting category article by ID',
    error_message_ko: 'ID로 카테고리 기사 조회 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_ARTICLE: {
    error_id: 'CATEGORY_ARTICLE_00012',
    error_message_en: 'Error while finding category article',
    error_message_ko: '카테고리 기사 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_CATEGORY_ARTICLE_BY_NAME: {
    error_id: 'CATEGORY_ARTICLE_00013',
    error_message_en: 'Error while finding category article',
    error_message_ko: '카테고리 기사 검색 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
