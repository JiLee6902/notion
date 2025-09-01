import { ApiProperty } from '@nestjs/swagger';
import { RequestPaging } from '@watch/common';
import { CategoryArticle, CategoryArticleTranslation } from '@watch/database';

export class CategoryArticleListRequest extends RequestPaging {
  @ApiProperty({ required: false })
  keyword?: string;
}

export class CategoryArticleTranslationDto {
  @ApiProperty()
  name: string;
  @ApiProperty()
  description?: string;
  @ApiProperty()
  language: string;

  static fromEntity(
    entity: CategoryArticleTranslation,
  ): CategoryArticleTranslationDto {
    const dto = new CategoryArticleTranslationDto();
    dto.name = entity.name;
    dto.description = entity.description;
    dto.language = entity.language;
    return dto;
  }
}

export class CategoryArticleDto {
  @ApiProperty()
  id: string;
  @ApiProperty({ type: Object })
  translations: { [language: string]: CategoryArticleTranslationDto };

  static fromEntity(entity: CategoryArticle): CategoryArticleDto {
    const dto = new CategoryArticleDto();
    dto.id = entity.id;
    dto.translations = {};
    if (Array.isArray(entity.categoryArticleTranslations)) {
      for (const t of entity.categoryArticleTranslations) {
        dto.translations[t.language] =
          CategoryArticleTranslationDto.fromEntity(t);
      }
    }
    return dto;
  }
}
