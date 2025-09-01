import { BaseError } from '../interface/base-error.interface';

export const FileError = {
  ERROR_WHILE_UPLOAD_FILE: {
    error_id: 'UPLOAD_FILE_00001',
    error_message_en: 'Error while uploading file',
    error_message_ko: '파일 업로드 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_FILE: {
    error_id: 'UPLOAD_FILE_00002',
    error_message_en: 'Error while deleting file',
    error_message_ko: '파일 삭제 중 오류가 발생했습니다',
  },
  ERROR_WHILE_MULTIPLE_FILES_UPLOAD: {
    error_id: 'UPLOAD_FILE_00003',
    error_message_en: 'Error while uploading multiple files',
    error_message_ko: '파일 업로드 중 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
