import { BaseError } from '../interface';

export const CommentError = {
  ERROR_WHILE_GET_BY_ARTICLE_ID: {
    error_id: 'COMMENT_001',
    error_message_en:
      'An error occurred while fetching comments by article ID.',
    error_message_ko: '게시물 ID로 댓글을 가져오는 중 오류가 발생했습니다.',
  },
  FETCH_COMMENT_BY_ARTICLE_ID_ERROR: {
    error_id: 'COMMENT_002',
    error_message_en: 'Failed to retrieve comments for the specified article.',
    error_message_ko: '지정된 게시물에 대한 댓글을 가져오지 못했습니다.',
  },
  NOT_FOUND_BY_ARTICLE_ID: {
    error_id: 'COMMENT_003',
    error_message_en: 'No comments found for the specified article.',
    error_message_ko: '지정된 게시물에 대한 댓글을 찾을 수 없습니다.',
  },
  CREATE_COMMENT_FAILED: {
    error_id: 'COMMENT_005',
    error_message_en: 'An error occurred while creating the comment.',
    error_message_ko: '댓글을 작성하는 중 오류가 발생했습니다.',
  },
  MENTIONED_CUSTOMERS_NOT_FOUND: {
    error_id: 'COMMENT_006',
    error_message_en: 'Mentioned customers not found.',
    error_message_ko: '멘션된 사용자를 찾을 수 없습니다.',
  },
  ERROR_WHILE_GET_BY_ID: {
    error_id: 'COMMENT_007',
    error_message_en: 'An error occurred while fetching comments by ID.',
    error_message_ko: '게시물 ID로 댓글을 가져오는 중 오류가 발생했습니다.',
  },
  TOGGLE_LIKE_FAILED: {
    error_id: 'COMMENT_008',
    error_message_en: 'An error occurred while toggling like for the comment.',
    error_message_ko: '댓글 좋아요를 전환하는 중 오류가 발생했습니다.',
  },

  CREATE_LIKE_ARTICLE_FAILED: {
    error_id: 'COMMENT_009',
    error_message_en: 'Failed to create like for the comment.',
    error_message_ko: '댓글에 좋아요를 생성하는 데 실패했습니다.',
  },
  INCREASE_TOTAL_LIKE_FAILED: {
    error_id: 'COMMENT_010',
    error_message_en: 'Failed to increase total likes for the comment.',
    error_message_ko: '댓글의 총 좋아요 수를 증가시키는 데 실패했습니다.',
  },
  REMOVE_LIKE_ARTICLE_FAILED: {
    error_id: 'COMMENT_011',
    error_message_en: 'Failed to remove like from the comment.',
    error_message_ko: '댓글의 좋아요를 제거하는 데 실패했습니다.',
  },
  DECREASE_TOTAL_LIKE_FAILED: {
    error_id: 'COMMENT_012',
    error_message_en: 'Failed to decrease total likes for the comment.',
    error_message_ko: '댓글의 총 좋아요 수를 감소시키는 데 실패했습니다.',
  },
  ERROR_WHILE_CREATE_LIKE: {
    error_id: 'COMMENT_013',
    error_message_en: 'Failed to create like for the comment.',
    error_message_ko: '댓글에 좋아요를 생성하는 데 실패했습니다.',
  },
  ERROR_WHILE_REMOVE_LIKE: {
    error_id: 'COMMENT_014',
    error_message_en: 'Failed to remove like from the comment.',
    error_message_ko: '댓글의 좋아요를 제거하는 데 실패했습니다.',
  },
  ERROR_WHILE_INCREASE_TOTAL_LIKE: {
    error_id: 'COMMENT_015',
    error_message_en: 'Failed to increase total likes for the comment.',
    error_message_ko: '댓글의 총 좋아요 수를 증가시키는 데 실패했습니다.',
  },
  ERROR_WHILE_DECREASE_TOTAL_LIKE: {
    error_id: 'COMMENT_016',
    error_message_en: 'Failed to decrease total likes for the comment.',
    error_message_ko: '댓글의 총 좋아요 수를 감소시키는 데 실패했습니다.',
  },
} satisfies Record<string, BaseError>;
