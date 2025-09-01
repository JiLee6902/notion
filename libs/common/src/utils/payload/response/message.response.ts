import { ApiProperty } from '@nestjs/swagger';

export class MessageResponse {
  @ApiProperty()
  code: number;

  @ApiProperty()
  message: string | null;

  constructor(code: number, message: string | null) {
    this.code = code;
    this.message = message;
  }

  static ok(message: string | null): MessageResponse {
    return new MessageResponse(200, message);
  }
}
