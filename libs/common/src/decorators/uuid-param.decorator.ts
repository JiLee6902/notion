import { Param } from '@nestjs/common';
import { CustomParseUUIDPipe } from '../pipes/validationUUID.pipe';

export function UuidParam(paramName: string) {
  return Param(paramName, new CustomParseUUIDPipe('4'));
}
