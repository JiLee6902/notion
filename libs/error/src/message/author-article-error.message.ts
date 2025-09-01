import { BaseError } from '../interface/base-error.interface';

export const AuthorArticleError = {
  ERROR_WHILE_CREATE_AUTHOR_ARTICLE: {
    error_id: 'AUTHOR_ARTICLE_00001',
    error_message_en: 'Error while creating author article',
    error_message_ko: '기사 작가 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_AUTHOR_ARTICLE: {
    error_id: 'AUTHOR_ARTICLE_00002',
    error_message_en: 'Error while updating author article',
    error_message_ko: '기사 작가 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_AUTHOR_ARTICLE: {
    error_id: 'AUTHOR_ARTICLE_00003',
    error_message_en: 'Error while deleting author article',
    error_message_ko: '기사 작가 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_AUTHOR_ARTICLES: {
    error_id: 'AUTHOR_ARTICLE_00004',
    error_message_en: 'Error while finding author articles',
    error_message_ko: '기사 작가 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_AUTHOR_ARTICLE_BY_ID: {
    error_id: 'AUTHOR_ARTICLE_00005',
    error_message_en: 'Error while finding author article by ID',
    error_message_ko: 'ID로 기사 작가 검색 중 오류가 발생했습니다',
  },
  AUTHOR_ARTICLE_NOT_FOUND: {
    error_id: 'AUTHOR_ARTICLE_00006',
    error_message_en: 'Author article not found',
    error_message_ko: '기사 작가를 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_AUTHOR_ARTICLES: {
    error_id: 'AUTHOR_ARTICLE_00007',
    error_message_en: 'Error while deleting multiple author articles',
    error_message_ko: '여러 기사 작가 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_AUTHOR_ARTICLES: {
    error_id: 'AUTHOR_ARTICLE_00008',
    error_message_en: 'Error while filtering author articles',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_AUTHOR_ARTICLE_BY_NAMES: {
    error_id: 'AUTHOR_ARTICLE_00009',
    error_message_en: 'Already exist author articles with this information',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_AUTHOR_BY_ACCOUNT: {
    error_id: 'AUTHOR_ARTICLE_00010',
    error_message_en: 'Already exist author articles with this information',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  AUTHOR_WITH_ACCOUNT_ALREADY_EXIST: {
    error_id: 'AUTHOR_ARTICLE_00011',
    error_message_en: 'Already exist author articles with this information',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },

  ERROR_WHILE_CHECK_IF_AUTHOR_WITH_ACCOUNT_USER_EXIST: {
    error_id: 'AUTHOR_ARTICLE_00010',
    error_message_en: 'Error while checking if author with account user exist',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  AUTHOR_WITH_ACCOUNT_USER_EXIST: {
    error_id: 'AUTHOR_ARTICLE_00011',
    error_message_en: 'Author with account user exist',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  AUTHOR_ARTICLE_WITH_NAME_ALREADY_EXIST: {
    error_id: 'AUTHOR_ARTICLE_00012',
    error_message_en: 'Author article with name already exist',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CHECK_IF_AUTHOR_HAVE_AT_LEAST_ONE_ARTICLE: {
    error_id: 'AUTHOR_ARTICLE_00013',
    error_message_en:
      'Error while checking if author have at least one article',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  AUTHOR_ALREALY_HAVE_AT_LEAST_ONE_ARTICLE: {
    error_id: 'AUTHOR_ARTICLE_00014',
    error_message_en: 'Author already have at least one article',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REMOVE_CUSTOMER_LINKED_WITH_AUHTHOR: {
    error_id: 'AUTHOR_ARTICLE_00015',
    error_message_en: 'Error while removing customer linked with author',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REMOVE_CUSTOMER_FROM_AUTHOR: {
    error_id: 'AUTHOR_ARTICLE_00016',
    error_message_en: 'Error while removing customer from author',
    error_message_ko: '기사 작가 필터링 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
