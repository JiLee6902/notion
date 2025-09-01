import { ApiProperty } from '@nestjs/swagger';
import { QuestionType } from '@watch/common/enum/quiz-poll.enum';
import { RequestPaging } from '@watch/common/utils/payload/request/request-paging';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class AnswerDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isCorrect?: boolean;
}

export class QuestionDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ enum: QuestionType })
  @IsEnum(QuestionType)
  @IsNotEmpty()
  type: QuestionType;

  @ApiProperty({ type: [AnswerDto] })
  @IsArray()
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}

export class GetQuestionsRequestDto extends RequestPaging {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({ required: false, enum: QuestionType })
  @IsEnum(QuestionType)
  @IsOptional()
  type?: QuestionType;
}
