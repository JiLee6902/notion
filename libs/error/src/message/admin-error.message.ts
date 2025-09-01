import { BaseError } from '../interface/base-error.interface';

export const AdminError = {
  ERROR_WHILE_CREATE_ADMIN: {
    error_id: 'ADMIN_00001',
    error_message_en: 'Error while creating admin',
    error_message_ko: '관리자 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_ADMIN: {
    error_id: 'ADMIN_00002',
    error_message_en: 'Error while updating admin',
    error_message_ko: '관리자 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_ADMIN: {
    error_id: 'ADMIN_00003',
    error_message_en: 'Error while deleting admin',
    error_message_ko: '관리자 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_ADMINS: {
    error_id: 'ADMIN_00004',
    error_message_en: 'Error while finding admins',
    error_message_ko: '관리자 검색 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_ADMIN_BY_ID: {
    error_id: 'ADMIN_00005',
    error_message_en: 'Error while finding admin by ID',
    error_message_ko: 'ID로 관리자 검색 중 오류가 발생했습니다',
  },
  ADMIN_NOT_FOUND: {
    error_id: 'ADMIN_00006',
    error_message_en: 'Admin not found',
    error_message_ko: '관리자를 찾을 수 없습니다',
  },
  EMAIL_ALREADY_EXISTS: {
    error_id: 'ADMIN_00007',
    error_message_en: 'Email already exists',
    error_message_ko: '이미 존재하는 이메일입니다',
  },
  INSUFFICIENT_PERMISSIONS: {
    error_id: 'ADMIN_00008',
    error_message_en: 'Insufficient permissions',
    error_message_ko: '권한이 부족합니다',
  },
  NOT_ANY_ADMIN_DELETED: {
    error_id: 'ADMIN_00009',
    error_message_en: 'No admin was deleted',
    error_message_ko: '삭제된 관리자가 없습니다',
  },
  NOT_ANY_ADMIN_UPDATED: {
    error_id: 'ADMIN_00010',
    error_message_en: 'No admin was updated',
    error_message_ko: '업데이트된 관리자가 없습니다',
  },
} satisfies Record<string, BaseError>;
