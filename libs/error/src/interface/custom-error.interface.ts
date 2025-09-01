// src/common/error/custom-error.interface.ts
import { HttpException, HttpStatus } from '@nestjs/common';
import { BaseError } from './base-error.interface';

export class CustomErrorInterface extends HttpException {
  constructor(errorEnum: BaseError, status: HttpStatus) {
    super(
      {
        error_id: errorEnum.error_id,
        error_message_en: errorEnum.error_message_en,
        error_message_ko: errorEnum.error_message_ko,
        status: status,
      },
      status,
    );
  }
}
