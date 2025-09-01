import { ApiExtraModels, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { generateExampleForTranslations, Language } from '@watch/common';

export class ArticleTranslationDto {
  @ApiProperty({
    description: 'ID of the article translation',
  })
  id: string;

  @ApiProperty({
    description: 'Title of the article',
  })
  title: string;

  @ApiProperty({
    description: 'Slug of the article',
  })
  slug: string;

  @ApiProperty({
    description: 'Language of the translation',
    enum: Language,
  })
  language: Language;

  @ApiProperty({
    description: 'Description of the article',
    required: false,
  })
  description?: string;

  static fromEntity(entity: any): ArticleTranslationDto {
    const dto = new ArticleTranslationDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.slug = entity.slug;
    dto.language = entity.language;
    dto.description = entity.description;
    return dto;
  }
}

export class ArticleTagDto {
  @ApiProperty({
    description: 'ID of the tag',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the tag',
  })
  name: string;

  static fromEntity(entity: any): ArticleTagDto {
    const dto = new ArticleTagDto();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}

export class AuthorArticleTranslationDto {
  @ApiProperty({
    description: 'ID of the author translation',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the author',
  })
  name: string;

  @ApiProperty({
    description: 'Language of the translation',
    enum: Language,
  })
  language: Language;

  @ApiProperty({
    description: 'Description of the author',
    required: false,
  })
  description?: string;

  static fromEntity(entity: any): AuthorArticleTranslationDto {
    const dto = new AuthorArticleTranslationDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.language = entity.language;
    dto.description = entity.description;
    return dto;
  }
}

export class CategoryArticleTranslationDto {
  @ApiProperty({
    description: 'ID of the category translation',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the category',
  })
  name: string;

  @ApiProperty({
    description: 'Language of the translation',
    enum: Language,
  })
  language: Language;

  static fromEntity(entity: any): CategoryArticleTranslationDto {
    const dto = new CategoryArticleTranslationDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.language = entity.language;
    return dto;
  }
}

export class ArticleAuthorDto {
  @ApiProperty({
    description: 'ID of the author',
  })
  id: string;

  @ApiProperty({
    description: 'Translations of the author',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(AuthorArticleTranslationDto) },
    example: generateExampleForTranslations(AuthorArticleTranslationDto),
  })
  translations: Record<string, AuthorArticleTranslationDto>;

  constructor() {
    this.translations = {};
  }

  static fromEntity(entity: any): ArticleAuthorDto {
    const dto = new ArticleAuthorDto();
    dto.id = entity.id;

    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        dto.translations[t.language] =
          AuthorArticleTranslationDto.fromEntity(t);
      }
    }

    return dto;
  }
}

export class ArticleCategoryDto {
  @ApiProperty({
    description: 'ID of the category',
  })
  id: string;

  @ApiProperty({
    description: 'Translations of the category',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(CategoryArticleTranslationDto),
    },
    example: generateExampleForTranslations(CategoryArticleTranslationDto),
  })
  translations: Record<string, CategoryArticleTranslationDto>;

  constructor() {
    this.translations = {};
  }

  static fromEntity(entity: any): ArticleCategoryDto {
    const dto = new ArticleCategoryDto();
    dto.id = entity.id;

    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        dto.translations[t.language] =
          CategoryArticleTranslationDto.fromEntity(t);
      }
    }

    return dto;
  }
}

@ApiExtraModels(
  ArticleTranslationDto,
  ArticleTagDto,
  AuthorArticleTranslationDto,
  CategoryArticleTranslationDto,
  ArticleAuthorDto,
  ArticleCategoryDto,
)
export class ArticleDto {
  @ApiProperty({
    description: 'ID of the article',
  })
  id: string;

  @ApiProperty({
    description: 'Check if the article is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the article',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the article',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Thumbnail URL of the article',
    required: false,
  })
  urlThumbnail?: string;

  @ApiProperty({
    description: 'Original language of the article',
  })
  originalLanguage: string;

  @ApiProperty({
    description: 'Translations of the article',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(ArticleTranslationDto) },
    example: generateExampleForTranslations(ArticleTranslationDto),
  })
  translations: Record<string, ArticleTranslationDto>;

  @ApiProperty({
    description: 'Tags of the article',
    type: [ArticleTagDto],
    required: false,
  })
  tags?: ArticleTagDto[];

  @ApiProperty({
    description: 'Author of the article',
    type: ArticleAuthorDto,
    required: false,
  })
  author?: ArticleAuthorDto;

  @ApiProperty({
    description: 'Category of the article',
    type: ArticleCategoryDto,
    required: false,
  })
  category?: ArticleCategoryDto;

  constructor() {
    this.translations = {};
  }

  static fromRawEntity(rawEntity: any): ArticleDto {
    const dto = new ArticleDto();

    dto.id = rawEntity.id;
    dto.active = rawEntity.active;
    dto.createdAt = rawEntity.createdat;
    dto.updatedAt = rawEntity.updatedat;
    dto.urlThumbnail = rawEntity.urlthumbnail;

    // Parse translations from JSON array to Record<string, ArticleTranslationDto>
    if (rawEntity.translations && Array.isArray(rawEntity.translations)) {
      for (const translation of rawEntity.translations) {
        dto.translations[translation.language] =
          ArticleTranslationDto.fromEntity(translation);
      }
    }

    // Parse tags from JSON
    if (rawEntity.tags && Array.isArray(rawEntity.tags)) {
      dto.tags = rawEntity.tags.map((tag: any) =>
        ArticleTagDto.fromEntity(tag),
      );
    }

    // Parse author from JSON
    if (rawEntity.author) {
      dto.author = ArticleAuthorDto.fromEntity(rawEntity.author);
    }

    // Parse category from JSON
    if (rawEntity.category) {
      dto.category = ArticleCategoryDto.fromEntity(rawEntity.category);
    }

    return dto;
  }
}
