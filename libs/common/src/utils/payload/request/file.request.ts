import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FileRequest {
  @IsString()
  @ApiProperty({
    description: 'File url',
    example: 'https://example.com/file.jpg',
  })
  url: string;
}
