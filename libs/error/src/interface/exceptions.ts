import { HttpStatus } from '@nestjs/common';
import { CustomErrorInterface } from './custom-error.interface';
import { BaseError } from './base-error.interface';

export class BadRequestException extends CustomErrorInterface {
  constructor(errorEnum: BaseError) {
    super(errorEnum, HttpStatus.BAD_REQUEST);
  }
}

export class NotFoundException extends CustomErrorInterface {
  constructor(errorEnum: BaseError) {
    super(errorEnum, HttpStatus.NOT_FOUND);
  }
}

export class UnauthorizedException extends CustomErrorInterface {
  constructor(errorEnum: BaseError) {
    super(errorEnum, HttpStatus.UNAUTHORIZED);
  }
}

export class ForbiddenException extends CustomErrorInterface {
  constructor(errorEnum: BaseError) {
    super(errorEnum, HttpStatus.FORBIDDEN);
  }
}

export class InternalServerErrorException extends CustomErrorInterface {
  constructor(errorEnum: BaseError) {
    super(errorEnum, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
