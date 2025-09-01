import { BaseError } from '../interface/base-error.interface';

export const ArticleError = {
  ERROR_WHILE_CREATE_ARTICLE: {
    error_id: 'ARTICLE_00001',
    error_message_en: 'Error while creating article',
    error_message_ko: '기사 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_ARTICLE: {
    error_id: 'ARTICLE_00002',
    error_message_en: 'Error while updating article',
    error_message_ko: '기사 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_ARTICLE: {
    error_id: 'ARTICLE_00003',
    error_message_en: 'Error while deleting article',
    error_message_ko: '기사 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_ARTICLES: {
    error_id: 'ARTICLE_00004',
    error_message_en: 'Error while finding articles',
    error_message_ko: '기사 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_ARTICLE_BY_ID: {
    error_id: 'ARTICLE_00005',
    error_message_en: 'Error while finding article by ID',
    error_message_ko: 'ID로 기사 검색 중 오류가 발생했습니다',
  },
  ARTICLE_NOT_FOUND: {
    error_id: 'ARTICLE_00006',
    error_message_en: 'Article not found',
    error_message_ko: '기사를 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_ARTICLES: {
    error_id: 'ARTICLE_00007',
    error_message_en: 'Error while deleting multiple articles',
    error_message_ko: '여러 기사 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_COUNTING_PICKED_ARTICLES: {
    error_id: 'ARTICLE_00017',
    error_message_en: 'Error while counting picked articles',
    error_message_ko: '선택된 기사 수를 세는 중 오류가 발생했습니다',
  },
  PICKED_ARTICLES_LIMIT_EXCEEDED: {
    error_id: 'ARTICLE_00018',
    error_message_en: 'Picked articles limit exceeded',
    error_message_ko: '선택된 기사 수가 제한을 초과했습니다',
  },
  ERROR_WHILE_FILTER_ARTICLES: {
    error_id: 'ARTICLE_00008',
    error_message_en: 'Error while filtering articles',
    error_message_ko: '기사 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_BOOKMARK_ARTICLE: {
    error_id: 'ARTICLE_00009',
    error_message_en: 'Error while bookmarking article',
    error_message_ko: '기사 북마크 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REMOVE_REPOSITORY_BOOKMARK: {
    error_id: 'ARTICLE_00010',
    error_message_en: 'Error while removing bookmarked article',
    error_message_ko: '북마크된 기사 제거 중 오류가 발생했습니다',
  },
  ERROR_WHILE_GET_BOOKMARKED_REPOSITORY: {
    error_id: 'ARTICLE_00011',
    error_message_en: 'Error while getting bookmarked articles',
    error_message_ko: '북마크된 기사 목록 조회 중 오류가 발생했습니다',
  },
  REPOSITORY_BOOKMARK_NOT_FOUND: {
    error_id: 'ARTICLE_00012',
    error_message_en: 'Bookmark not found',
    error_message_ko: '해당 북마크를 찾을 수 없습니다',
  },
  ARTICLE_BOOKMARK_ALREALY_EXIST: {
    error_id: 'ARTICLE_00013',
    error_message_en: 'Article has already been bookmarked',
    error_message_ko: '기사가 이미 북마크되었습니다',
  },

  ARTICLE_BOOKMARK_NOT_EXIST: {
    error_id: 'ARTICLE_00014',
    error_message_en: 'Article is not bookmarked',
    error_message_ko: '기사가 북마크되지 않았습니다',
  },
  ERROR_WHILE_REMOVE_ARTICLE_BOOKMARK: {
    error_id: 'ARTICLE_00015',
    error_message_en: 'An error occurred while removing the article bookmark.',
    error_message_ko: '아티클 즐겨찾기를 제거하는 중 오류가 발생했습니다.',
  },
  ERROR_WHILE_GET_BOOKMARKED_ARTICLES: {
    error_id: 'ARTICLE_00016',
    error_message_en: 'An error occurred while retrieving bookmarked articles.',
    error_message_ko: '즐겨찾기된 아티클을 가져오는 중 오류가 발생했습니다.',
  },
} satisfies Record<string, BaseError>;
