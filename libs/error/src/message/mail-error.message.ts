import { BaseError } from '../interface';

export const MailError = {
  ERROR_WHILE_SENDING_OTP: {
    error_id: 'MAIL_00001',
    error_message_en: 'An error occurred while sending the OTP',
    error_message_ko: 'OTP 전송 중 오류가 발생했습니다',
  },
  ERROR_WHILE_VERIFYING_OTP: {
    error_id: 'MAIL_00002',
    error_message_en: 'An error occurred while verifying the OTP',
    error_message_ko: 'OTP 확인 중 오류가 발생했습니다',
  },
  OTP_EXPIRED_OR_INVALID: {
    error_id: 'MAIL_00003',
    error_message_en: 'OTP is expired or invalid',
    error_message_ko: 'OTP가 만료되었거나 유효하지 않습니다',
  },
  OTP_INCORRECT: {
    error_id: 'MAIL_00004',
    error_message_en: 'The OTP code is incorrect',
    error_message_ko: 'OTP 코드가 올바르지 않습니다',
  },
  LIMIT_SEND_OTP_PER_DAY: {
    error_id: 'MAIL_00005',
    error_message_en: 'You can only send OTP up to 5 times per day',
    error_message_ko: 'OTP는 하루에 최대 5번까지 전송할 수 있습니다',
  },

  LIMIT_SEND_OTP_PER_TIME: {
    error_id: 'MAIL_00006',
    error_message_en: 'You can only send OTP up to 3 times every 15 minutes',
    error_message_ko: 'OTP는 15분마다 최대 3번까지 전송할 수 있습니다',
  },

  LIMIT_OTP_RESEND_COOLDOWN_SECONDS: {
    error_id: 'MAIL_00007',
    error_message_en: 'You can only resend OTP once every 60s',
    error_message_ko: '5분 올바른 OTP는 한번만 전송할 수 있습니다',
  },
  CUSTOMER_NOT_FOUND: {
    error_id: 'MAIL_00008',
    error_message_en: 'Customer not found',
    error_message_ko: '고객은 찾을 수 없습니다',
  },
  ERROR_WHILE_VERIFYING_EMAIL: {
    error_id: 'MAIL_00009',
    error_message_en: 'An error occurred while verifying the email',
    error_message_ko: '이메일 확인 중 오류가 발생했습니다',
  },
  CUSTOMER_ALREADY_EXISTS: {
    error_id: 'MAIL_00010',
    error_message_en: 'Customer already exists',
    error_message_ko: '고객이 이미 존재합니다',
  },
} satisfies Record<string, BaseError>;
