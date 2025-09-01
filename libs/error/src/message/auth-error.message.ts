import { BaseError } from '../interface/base-error.interface';

export const AuthError = {
  INVALID_EMAIL_OR_PASSWORD: {
    error_id: 'AUTH_00001',
    error_message_en: 'Invalid email or password',
    error_message_ko: '이메일 또는 비밀번호가 잘못되었습니다',
  },
  ACCOUNT_LOCKED: {
    error_id: 'AUTH_00002',
    error_message_en: 'Account is locked',
    error_message_ko: '계정이 잠겨 있습니다',
  },
  ACCOUNT_EXPIRED: {
    error_id: 'AUTH_00003',
    error_message_en: 'Account has expired',
    error_message_ko: '계정이 만료되었습니다',
  },
  ERROR_WHILE_LOGIN_BY_GOOGLE: {
    error_id: 'AUTH_00005',
    error_message_en: 'Error while login by Google',
    error_message_ko: '구글로 로그인하는 중 오류가 발생했습니다',
  },
  EMAIL_NOT_EXIST: {
    error_id: 'AUTH_00006',
    error_message_en: 'Email does not exist',
    error_message_ko: '이메일이 존재하지 않습니다',
  },
  ERROR_WHILE_LOGIN: {
    error_id: 'AUTH_00007',
    error_message_en: 'Error while login',
    error_message_ko: '로그인 중 오류가 발생했습니다',
  },
  ERROR_WHILE_VALIDATE_EMPLOYEE: {
    error_id: 'AUTH_00008',
    error_message_en: 'Error while validating employee',
    error_message_ko: '직원 검증 중 오류가 발생했습니다',
  },
  ERROR_WHILE_FIND_EMPLOYEE: {
    error_id: 'AUTH_00009',
    error_message_en: 'Error while finding employee',
    error_message_ko: '직원 검색 중 오류가 발생했습니다',
  },
  INSUFFICIENT_PERMISSIONS: {
    error_id: 'AUTH_00010',
    error_message_en: 'You do not have permission to access this resource',
    error_message_ko: '이 리소스에 액세스할 권한이 없습니다',
  },
  ERROR_WHILE_REGISTER: {
    error_id: 'AUTH_00011',
    error_message_en: 'Error while registering',
    error_message_ko: '회원가입 중 오류가 발생했습니다',
  },
  EMAIL_ALREADY_EXIST: {
    error_id: 'AUTH_00012',
    error_message_en: 'Email already exists',
    error_message_ko: '이메일은 액성된 이메일입니다',
  },
  ERROR_WHILE_CREATE_CUSTOMER: {
    error_id: 'AUTH_00013',
    error_message_en: 'Error while creating customer',
    error_message_ko: '고객 생성 중 오류가 발생했습니다',
  },
  CONFIRM_PASSWORD_NOT_MATCH: {
    error_id: 'AUTH_00014',
    error_message_en: 'Confirm password does not match',
    error_message_ko: '비밀번호 확인이 일치하지 않습니다',
  },
  ERROR_WHILE_LOGOUT: {
    error_id: 'AUTH_00015',
    error_message_en: 'Error while logout',
    error_message_ko: '로그아웃 중 오류가 발생했습니다',
  },
  ERROR_WHILE_REFRESH_TOKEN: {
    error_id: 'AUTH_00016',
    error_message_en: 'Error while refresh token',
    error_message_ko: '퀀키 전화준 오류가 발생했습니다',
  },
  INVALID_REFRESH_TOKEN: {
    error_id: 'AUTH_00017',
    error_message_en: 'Invalid refresh token',
    error_message_ko: '잘못된 리프레시 토큰입니다',
  },
  REFRESH_TOKEN_EXPIRED: {
    error_id: 'AUTH_00018',
    error_message_en: 'Refresh token has expired',
    error_message_ko: '리프레시 토큰이 만료되었습니다',
  },
  CUSTOMER_NOT_FOUND: {
    error_id: 'AUTH_00019',
    error_message_en: 'Customer not found',
    error_message_ko: '고객은 찾을 수 없습니다',
  },
  ADMIN_NOT_FOUND: {
    error_id: 'AUTH_00020',
    error_message_en: 'Admin not found',
    error_message_ko: '관리자은 찾을 수 없습니다',
  },
  INVALID_USERNAME_OR_PASSWORD: {
    error_id: 'AUTH_00021',
    error_message_en: 'Invalid username or password',
    error_message_ko: '잘못된 사용자 이름 또는 비밀번호입니다',
  },
  CUSTOMER_USERNAME_IS_EXIST: {
    error_id: 'AUTH_00022',
    error_message_en: 'Customer username already exists',
    error_message_ko: '고객 사용자 이름은 이미 존재합니다',
  },
  CUSTOMER_USERNAME_IS_NOT_EXIST: {
    error_id: 'AUTH_00023',
    error_message_en: 'Customer username does not exist',
    error_message_ko: '고객 사용자 이름이 존재하지 않습니다',
  },
  ERROR_WHILE_CHECK_CUSTOMER_EXISTENCE: {
    error_id: 'AUTH_00024',
    error_message_en: 'Error while checking customer existence',
    error_message_ko: '고객 존재 여부 확인 중 오류가 발생했습니다',
  },
  EMAIL_ALREADY_REMOVE: {
    error_id: 'AUTH_00025',
    error_message_en: 'Email has been removed',
    error_message_ko: '이메일이 삭제되었습니다',
  },
  SESSION_ID_INVALID: {
    error_id: 'AUTH_00026',
    error_message_en: 'Invalid session ID',
    error_message_ko: '유효하지 않은 세션 ID',
  },
} satisfies Record<string, BaseError>;
