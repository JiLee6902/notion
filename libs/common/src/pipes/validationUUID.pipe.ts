import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import { DataError } from '@watch/error';
import { isUUID } from 'class-validator';

@Injectable()
export class CustomParseUUIDPipe implements PipeTransform {
  constructor(private readonly version: '3' | '4' | '5' = '4') {}

  transform(value: any, metadata: ArgumentMetadata) {
    if (typeof value !== 'string' || !isUUID(value, this.version)) {
      throw new BadRequestException({
        ...DataError.VALIDATION_ERROR,
        error_message_en: `Invalid UUID format for param "${metadata.data}"`,
      });
    }

    return value;
  }
}
