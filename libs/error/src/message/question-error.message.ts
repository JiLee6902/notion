import { BaseError } from '../interface/base-error.interface';

export const QuestionError = {
  ERROR_WHILE_CREATE_QUESTION: {
    error_id: 'QUESTION_00001',
    error_message_en: 'Error while creating question',
    error_message_ko: '질문 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_QUESTION: {
    error_id: 'QUESTION_00002',
    error_message_en: 'Error while updating question',
    error_message_ko: '질문 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_QUESTION: {
    error_id: 'QUESTION_00003',
    error_message_en: 'Error while deleting question',
    error_message_ko: '질문 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_QUESTIONS: {
    error_id: 'QUESTION_00004',
    error_message_en: 'Error while finding questions',
    error_message_ko: '질문 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_QUESTION_BY_ID: {
    error_id: 'QUESTION_00005',
    error_message_en: 'Error while finding question by ID',
    error_message_ko: 'ID로 질문 검색 중 오류가 발생했습니다',
  },
  QUESTION_NOT_FOUND: {
    error_id: 'QUESTION_00006',
    error_message_en: 'Question not found',
    error_message_ko: '질문을 찾을 수 없습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_QUESTIONS: {
    error_id: 'QUESTION_00007',
    error_message_en: 'Error while deleting multiple questions',
    error_message_ko: '여러 질문 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FILTER_QUESTIONS: {
    error_id: 'QUESTION_00008',
    error_message_en: 'Error while filtering questions',
    error_message_ko: '질문 필터링 중 오류가 발생했습니다',
  },
  QUESTION_TITLE_REQUIRED: {
    error_id: 'QUESTION_00009',
    error_message_en: 'Question title is required',
    error_message_ko: '질문 제목이 필요합니다',
  },
  ANSWER_CONTENT_REQUIRED: {
    error_id: 'QUESTION_00010',
    error_message_en: 'Answer content is required',
    error_message_ko: '답변 내용이 필요합니다',
  },

  // Answer-specific errors
  ERROR_WHILE_CREATE_ANSWER: {
    error_id: 'QUESTION_00011',
    error_message_en: 'Error while creating answer',
    error_message_ko: '답변 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_ANSWER: {
    error_id: 'QUESTION_00012',
    error_message_en: 'Error while updating answer',
    error_message_ko: '답변 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_ANSWER: {
    error_id: 'QUESTION_00013',
    error_message_en: 'Error while deleting answer',
    error_message_ko: '답변 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_ANSWER_BY_ID: {
    error_id: 'QUESTION_00014',
    error_message_en: 'Error while finding answer by ID',
    error_message_ko: 'ID로 답변 검색 중 오류가 발생했습니다',
  },
  ANSWER_NOT_FOUND: {
    error_id: 'QUESTION_00015',
    error_message_en: 'Answer not found',
    error_message_ko: '답변을 찾을 수 없습니다',
  },
  ERROR_WHILE_FIND_ANSWERS_BY_QUESTION_ID: {
    error_id: 'QUESTION_00016',
    error_message_en: 'Error while finding answers by question ID',
    error_message_ko: '질문 ID로 답변 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_MARK_CORRECT_ANSWER: {
    error_id: 'QUESTION_00017',
    error_message_en: 'Error while marking correct answer',
    error_message_ko: '정답 표시 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REORDER_ANSWERS: {
    error_id: 'QUESTION_00018',
    error_message_en: 'Error while reordering answers',
    error_message_ko: '답변 순서 변경 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_MULTIPLE_ANSWERS: {
    error_id: 'QUESTION_00019',
    error_message_en: 'Error while deleting multiple answers',
    error_message_ko: '여러 답변 삭제 중 오류가 발생했습니다',
  },

  // Validation errors
  INVALID_QUESTION_TYPE: {
    error_id: 'QUESTION_00020',
    error_message_en: 'Invalid question type',
    error_message_ko: '유효하지 않은 질문 유형입니다',
  },
  INVALID_QUESTION_STATUS: {
    error_id: 'QUESTION_00021',
    error_message_en: 'Invalid question status',
    error_message_ko: '유효하지 않은 질문 상태입니다',
  },
  QUESTION_DESCRIPTION_REQUIRED: {
    error_id: 'QUESTION_00022',
    error_message_en: 'Question description is required',
    error_message_ko: '질문 설명이 필요합니다',
  },
  INVALID_DISPLAY_ORDER: {
    error_id: 'QUESTION_00023',
    error_message_en: 'Invalid display order',
    error_message_ko: '유효하지 않은 표시 순서입니다',
  },
  ANSWER_TRANSLATIONS_REQUIRED: {
    error_id: 'QUESTION_00024',
    error_message_en: 'Answer translations are required',
    error_message_ko: '답변 번역이 필요합니다',
  },
  QUESTION_TRANSLATIONS_REQUIRED: {
    error_id: 'QUESTION_00025',
    error_message_en: 'Question translations are required',
    error_message_ko: '질문 번역이 필요합니다',
  },

  // Business logic errors
  CANNOT_DELETE_QUESTION_WITH_ACTIVE_ANSWERS: {
    error_id: 'QUESTION_00026',
    error_message_en: 'Cannot delete question with active answers',
    error_message_ko: '활성 답변이 있는 질문을 삭제할 수 없습니다',
  },
  QUIZ_MUST_HAVE_CORRECT_ANSWER: {
    error_id: 'QUESTION_00027',
    error_message_en: 'Quiz must have at least one correct answer',
    error_message_ko: '퀴즈는 적어도 하나의 정답이 있어야 합니다',
  },
  POLL_CANNOT_HAVE_CORRECT_ANSWER: {
    error_id: 'QUESTION_00028',
    error_message_en: 'Poll cannot have correct answers',
    error_message_ko: '투표는 정답을 가질 수 없습니다',
  },
  DUPLICATE_DISPLAY_ORDER: {
    error_id: 'QUESTION_00029',
    error_message_en: 'Duplicate display order found',
    error_message_ko: '중복된 표시 순서가 발견되었습니다',
  },
  ANSWER_BELONGS_TO_DIFFERENT_QUESTION: {
    error_id: 'QUESTION_00030',
    error_message_en: 'Answer belongs to a different question',
    error_message_ko: '답변이 다른 질문에 속합니다',
  },

  // Translation errors
  ERROR_WHILE_CREATE_QUESTION_TRANSLATION: {
    error_id: 'QUESTION_00031',
    error_message_en: 'Error while creating question translation',
    error_message_ko: '질문 번역 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_QUESTION_TRANSLATION: {
    error_id: 'QUESTION_00032',
    error_message_en: 'Error while updating question translation',
    error_message_ko: '질문 번역 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CREATE_ANSWER_TRANSLATION: {
    error_id: 'QUESTION_00033',
    error_message_en: 'Error while creating answer translation',
    error_message_ko: '답변 번역 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_ANSWER_TRANSLATION: {
    error_id: 'QUESTION_00034',
    error_message_en: 'Error while updating answer translation',
    error_message_ko: '답변 번역 업데이트 중 오류가 발생했습니다',
  },
  INVALID_LANGUAGE_CODE: {
    error_id: 'QUESTION_00035',
    error_message_en: 'Invalid language code',
    error_message_ko: '유효하지 않은 언어 코드입니다',
  },

  INSUFFICIENT_PERMISSION_TO_DELETE_QUESTION: {
    error_id: 'QUESTION_00036',
    error_message_en: 'Insufficient permission to delete question',
    error_message_ko: '질문을 삭제할 권한이 부족합니다',
  },
  INSUFFICIENT_PERMISSION_TO_UPDATE_QUESTION: {
    error_id: 'QUESTION_00037',
    error_message_en: 'Insufficient permission to update question',
    error_message_ko: '질문을 수정할 권한이 부족합니다',
  },
  QUESTION_IS_PUBLISHED_CANNOT_DELETE: {
    error_id: 'QUESTION_00038',
    error_message_en: 'Published question cannot be deleted',
    error_message_ko: '게시된 질문은 삭제할 수 없습니다',
  },

  DATABASE_CONNECTION_ERROR: {
    error_id: 'QUESTION_00039',
    error_message_en: 'Database connection error',
    error_message_ko: '데이터베이스 연결 오류',
  },
  TRANSACTION_FAILED: {
    error_id: 'QUESTION_00040',
    error_message_en: 'Transaction failed',
    error_message_ko: '트랜잭션 실패',
  },

  INVALID_QUESTION_ID_NOT_UUID: {
    error_id: 'QUESTION_INVALID_ID_NOT_UUID',
    error_message_en: 'Invalid question id (not a UUID)',
    error_message_ko: 'Id câu hỏi không hợp lệ (không phải UUID)',
  },
  INVALID_SELECTED_ORDER: {
    error_id: 'QUESTION_00041',
    error_message_en: 'Selected order exceeds the maximum allowed',
    error_message_ko: '선택한 순서가 허용된 최대값을 초과했습니다',
  },
  ERROR_WHILE_UPDATE_SELECTED_ORDER_QUESTION: {
    error_id: 'QUESTION_00042',
    error_message_en: 'Error while updating question',
    error_message_ko: '질문 업데이트 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
