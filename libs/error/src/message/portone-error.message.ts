import { BaseError } from '../interface/base-error.interface';

export const PortOneError = {
  API_CONFIG_ERROR: {
    error_id: 'PORTONE_00001',
    error_message_en: 'PortOne API key or secret key is not configured',
    error_message_ko: 'PortOne API 키 또는 시크릿 키가 구성되지 않았습니다',
  },
  JWT_TOKEN_ERROR: {
    error_id: 'PORTONE_00002',
    error_message_en: 'Failed to create JWT token for PortOne API',
    error_message_ko: 'PortOne API용 JWT 토큰 생성에 실패했습니다',
  },
  SIGNATURE_ERROR: {
    error_id: 'PORTONE_00003',
    error_message_en: 'Failed to generate signature hash for PortOne API',
    error_message_ko: 'PortOne API용 서명 해시 생성에 실패했습니다',
  },
  PAYMENT_LINK_ERROR: {
    error_id: 'PORTONE_00004',
    error_message_en: 'Failed to generate payment link for PortOne API',
    error_message_ko: 'PortOne API용 결제 링크 생성에 실패했습니다',
  },
  WEBHOOK_VERIFICATION_ERROR: {
    error_id: 'PORTONE_00005',
    error_message_en: 'Webhook verification failed for PortOne callback',
    error_message_ko: 'PortOne 콜백의 웹훅 검증에 실패했습니다',
  },
  API_AUTH_ERROR: {
    error_id: 'PORTONE_00006',
    error_message_en: 'Failed to authenticate with PortOne API',
    error_message_ko: 'PortOne API 인증에 실패했습니다',
  },
  PAYMENT_INFO_ERROR: {
    error_id: 'PORTONE_00007',
    error_message_en:
      'Error while retrieving payment information from PortOne API',
    error_message_ko:
      'PortOne API에서 결제 정보를 가져오는 중 오류가 발생했습니다',
  },
  CALLBACK_PROCESSING_ERROR: {
    error_id: 'PORTONE_00008',
    error_message_en: 'Error while processing PortOne callback',
    error_message_ko: 'PortOne 콜백 처리 중 오류가 발생했습니다',
  },
  CALLBACK_SAVE_ERROR: {
    error_id: 'PORTONE_00009',
    error_message_en: 'Error while saving PortOne callback',
    error_message_ko: 'PortOne 콜백 저장 중 오류가 발생했습니다',
  },
  PAYMENT_INFO_SAVE_ERROR: {
    error_id: 'PORTONE_00010',
    error_message_en: 'Error while saving PortOne payment information',
    error_message_ko: 'PortOne 결제 정보 저장 중 오류가 발생했습니다',
  },
  PAYMENT_INFO_UPDATE_ERROR: {
    error_id: 'PORTONE_00011',
    error_message_en: 'Error while updating PortOne payment information',
    error_message_ko: 'PortOne 결제 정보 업데이트 중 오류가 발생했습니다',
  },
  PAYMENT_INFO_REFRESH_ERROR: {
    error_id: 'PORTONE_00012',
    error_message_en: 'Error while refreshing PortOne payment information',
    error_message_ko: 'PortOne 결제 정보 새로 고침 중 오류가 발생했습니다',
  },
  PORTONE_API_CONFIG_ERROR: {
    error_id: 'PORTONE_00013',
    error_message_en: 'PortOne API configuration is missing or invalid',
    error_message_ko: 'PortOne API 구성 정보가 누락되었거나 잘못되었습니다',
  },
  PORTONE_JWT_TOKEN_ERROR: {
    error_id: 'PORTONE_00014',
    error_message_en: 'PortOne JWT token generation failed',
    error_message_ko: 'PortOne JWT 토큰 생성에 실패했습니다',
  },
  PORTONE_PAYMENT_LINK_ERROR: {
    error_id: 'PORTONE_00015',
    error_message_en: 'PortOne payment link generation failed',
    error_message_ko: 'PortOne 결제 링크 생성에 실패했습니다',
  },
} satisfies Record<string, BaseError>;
