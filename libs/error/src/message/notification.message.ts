import { BaseError } from '../interface';

export const NotificationError = {
  CREATE_ERROR: {
    error_id: 'NOTIFICATION_00001',
    error_message_en: 'Error while creating notification',
    error_message_ko: '공지사항 생성 중 오류가 발생했습니다',
  },
  FIND_ALL_ERROR: {
    error_id: 'NOTIFICATION_00002',
    error_message_en: 'Error while finding notifications',
    error_message_ko: '공지사항 검색 중 오류가 발생했습니다',
  },
  FIND_ONE_ERROR: {
    error_id: 'NOTIFICATION_00003',
    error_message_en: 'Error while finding notification',
    error_message_ko: '공지사항 검색 중 오류가 발생했습니다',
  },
  NOT_FOUND: {
    error_id: 'NOTIFICATION_00004',
    error_message_en: 'Notification not found',
    error_message_ko: '공지사항을 찾을 수 없습니다',
  },
  SEND_EMAIL_ERROR: {
    error_id: 'NOTIFICATION_00005',
    error_message_en: 'Error while sending email',
    error_message_ko: '이메일 전송 중 오류가 발생했습니다',
  },
  ERROR_WHILE_INIT_NOTIFICATION: {
    error_id: 'NOTIFICATION_00006',
    error_message_en: 'Error while initializing notification',
    error_message_ko: '공지사항 초기화 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
