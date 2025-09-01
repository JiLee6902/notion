import { BaseError } from '../interface/base-error.interface';

export const FrameError = {
  ERROR_WHILE_FIND_FRAME_BY_ID: {
    error_id: 'FRAME_00001',
    error_message_en: 'Error while finding frame by ID',
    error_message_ko: 'ID로 프레임 검색 중 오류가 발생했습니다',
  },
  FRAME_NOT_FOUND: {
    error_id: 'FRAME_00002',
    error_message_en: 'Frame not found',
    error_message_ko: '프레임을 찾을 수 없습니다',
  },
  ERROR_WHILE_FILTER_FRAMES: {
    error_id: 'FRAME_00003',
    error_message_en: 'Error while filtering frames',
    error_message_ko: '프레임 필터링 중 오류가 발생했습니다',
  },
  ERROR_WHILE_CREATE_FRAME: {
    error_id: 'FRAME_00004',
    error_message_en: 'Error while creating frame',
    error_message_ko: '프레임 생성 중 오류가 발생했습니다',
  },
  ERROR_WHILE_UPDATE_FRAME: {
    error_id: 'FRAME_00005',
    error_message_en: 'Error while updating frame',
    error_message_ko: '프레임 업데이트 중 오류가 발생했습니다',
  },
  ERROR_WHILE_DELETE_FRAME: {
    error_id: 'FRAME_00006',
    error_message_en: 'Error while deleting frame',
    error_message_ko: '프레임 삭제 중 오류가 발생했습니다',
  },
  FRAME_NAME_ALREADY_EXISTS: {
    error_id: 'FRAME_00007',
    error_message_en: 'Frame name already exists',
    error_message_ko: '프레임 이름이 이미 존재합니다',
  },
  INVALID_FRAME_DATA: {
    error_id: 'FRAME_00008',
    error_message_en: 'Invalid frame data',
    error_message_ko: '유효하지 않은 프레임 데이터입니다',
  },
} satisfies Record<string, BaseError>;
