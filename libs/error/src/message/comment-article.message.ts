import { BaseError } from '../interface';

export const CommentError = {
  MENTIONED_CUSTOMERS_NOT_FOUND: {
    error_id: 'COMMENT_001',
    error_message_en: 'Mentioned customers not found',
    error_message_ko: '멘션된 사용자를 찾을 수 없습니다.',
  },
  ARTICLE_NOT_FOUND: {
    error_id: 'COMMENT_002',
    error_message_en: 'Article not found',
    error_message_ko: '게시글을 찾을 수 없습니다.',
  },
  ERROR_WHILE_GET_BY_ARTICLE_ID: {
    error_id: 'COMMENT_003',
    error_message_en: 'Error while getting comments by article ID',
    error_message_ko: '게시글 댓글을 가져오는 중 오류가 발생했습니다.',
  },
  CREATE_COMMENT_FAILED: {
    error_id: 'COMMENT_004',
    error_message_en: 'Failed to create comment',
    error_message_ko: '댓글 작성에 실패했습니다.',
  },
  ERROR_WHILE_GET_BY_ID: {
    error_id: 'COMMENT_005',
    error_message_en: 'Error while getting comment by ID',
    error_message_ko: '댓글을 불러오는 중 오류가 발생했습니다.',
  },
} satisfies Record<string, BaseError>;
