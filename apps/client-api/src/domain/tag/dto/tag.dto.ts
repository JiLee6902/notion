import { ApiProperty } from '@nestjs/swagger';
import { Tag } from '@watch/database';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class TagDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  articleId?: string;
}

export class FilterTagRequest {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsArray()
  ids?: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  page?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  limit?: number;
}

export class DeleteMultipleTagRequest {
  @ApiProperty({ type: [String] })
  @IsArray()
  ids: string[];
}

export class TagMapper {
  static toListDto(tags: Tag[]): TagDto[] {
    return tags.map((tag) => this.toDto(tag));
  }

  static toDto(tag: Tag): TagDto {
    const dto = new TagDto();
    dto.id = tag.id;
    dto.name = tag.name;
    return dto;
  }
}
