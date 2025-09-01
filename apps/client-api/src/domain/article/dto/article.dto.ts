import { ApiProperty } from '@nestjs/swagger';
import {
  HeaderItem,
  Language,
  RequestPaging,
  scanHtmlContent,
  ValueLabelResponse,
} from '@watch/common';
import {
  Article,
  CategoryArticle,
  Specifications,
  Tag,
  TranslationArticle,
} from '@watch/database';
import { AuthorArticle } from '@watch/database/entities/author-article.entity';
import { Transform } from 'class-transformer';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class ArticleTranslationDto {
  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  language: string;

  @ApiProperty({ required: false })
  description?: string;

  tags?: string[];

  @ApiProperty({ required: false })
  content?: string;

  @ApiProperty({ required: false })
  announcement?: string;

  headers?: HeaderItem[];

  metadata?: Specifications;

  static toResponseDto(
    entity: TranslationArticle,
  ): ArticleTranslationDto | undefined {
    if (!entity) return undefined;
    return {
      title: entity.title,
      tags:
        entity.articleTags && entity.articleTags.length > 0
          ? entity.articleTags.map((e) => e.tag.name)
          : [],
      slug: entity.slug,
      language: entity.language,
      description: entity.description,
      content: entity.content,
      announcement: entity.announcement,
      headers: scanHtmlContent(entity.content).headers,
      metadata: entity.specifications,
    };
  }
}

export class AuthorDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ required: false })
  urlAvatar?: string;
}

export class CategoryDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: false })
  description?: string;
}

export class TagDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  static toResponseDto(entity: any): TagDto {
    return {
      id: entity.id,
      name: entity.name,
    };
  }

  static toLabelValueResponseDto(tags: Tag): ValueLabelResponse {
    return {
      label: tags.name,
      value: tags.id,
    };
  }
}

export class ArticleDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ required: false })
  urlThumbnail?: string;

  @ApiProperty({ required: false })
  originalLanguage?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ required: false, type: () => CategoryDto })
  category?: CategoryDto;

  @ApiProperty({ required: false, type: () => AuthorDto })
  author?: AuthorDto;

  @ApiProperty({ required: false, type: () => [TagDto] })
  tags?: TagDto[];

  @ApiProperty({ required: false, type: () => [ArticleTranslationDto] })
  translations?: ArticleTranslationDto[];
}

export class ArticleFilterRequest extends RequestPaging {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  categoryIds?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  tags?: string[];

  @ApiProperty({ required: false, type: [String] })
  @IsArray()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? [value] : value))
  contributorIds?: string[];
}

export class AuthorTranslationDto {
  @ApiProperty()
  language: Language;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  description?: string;

  @ApiProperty({ required: false })
  favoriteEra?: string;

  @ApiProperty({ required: false })
  grail?: string;

  @ApiProperty({ required: false })
  onePickFromCollection?: string;

  @ApiProperty({ required: false })
  hotTake?: string;

  static toResponseDto(entity: any): AuthorTranslationDto {
    return {
      language: entity.language,
      name: entity.name,
      description: entity.description,
      favoriteEra: entity.favoriteEra,
      grail: entity.grail,
      onePickFromCollection: entity.onePickFromCollection,
      hotTake: entity.hotTake,
    };
  }
}

export class AuthorResponseDto {
  @ApiProperty()
  id: string;
  @ApiProperty({ required: false })
  urlAvatar?: string;
  @ApiProperty({
    required: false,
    type: AuthorTranslationDto,
    additionalProperties: true,
    description: 'Translations keyed by language',
  })
  translations?: Record<string, AuthorTranslationDto>;

  static toResponseDto(
    entities: AuthorArticle[] | null | undefined,
  ): AuthorResponseDto[] | undefined {
    if (!entities || entities.length === 0) return undefined;
    return entities.map((entity) => {
      return {
        id: entity.author.id,
        urlAvatar: entity.author.urlAvatar,
        translations: (entity.author.authorArticleTranslations || []).reduce(
          (acc, t) => {
            const dto = AuthorTranslationDto.toResponseDto(t);
            if (dto && dto.language) acc[String(dto.language)] = dto;
            return acc;
          },
          {} as { [key: string]: AuthorTranslationDto },
        ),
      };
    });
  }
}

export class CategoryTranslationDto {
  @ApiProperty()
  language: Language;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  description?: string;

  static toResponseDto(entity: any): CategoryTranslationDto {
    return {
      language: entity.language,
      name: entity.name,
      description: entity.description,
    };
  }
}

export class CategoryResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({
    required: false,
    type: CategoryTranslationDto,
    additionalProperties: true,
    description: 'Translations keyed by language',
  })
  translations?: Record<string, CategoryTranslationDto>;

  static toResponseDto(
    entity: CategoryArticle | null | undefined,
  ): CategoryResponseDto | undefined {
    if (!entity) return undefined;
    return {
      id: entity.id,
      translations: (entity.categoryArticleTranslations || []).reduce(
        (acc, t) => {
          const dto = CategoryTranslationDto.toResponseDto(t);
          if (dto && dto.language) acc[String(dto.language)] = dto;
          return acc;
        },
        {} as Record<string, CategoryTranslationDto>,
      ),
    };
  }
}

export class ArticleResponseDto {
  @ApiProperty()
  id: string;
  @ApiProperty({ required: false })
  urlThumbnail?: string;
  @ApiProperty({ required: false })
  originalLanguage?: string;
  @ApiProperty()
  createdAt: Date;
  @ApiProperty()
  updatedAt: Date;
  @ApiProperty({ required: false, type: () => CategoryResponseDto })
  category?: CategoryResponseDto;
  @ApiProperty({ required: false, type: () => AuthorResponseDto })
  author?: AuthorResponseDto[];
  @ApiProperty({ required: false, type: () => [TagDto] })
  tags?: TagDto[];

  @ApiProperty({ required: false, type: () => Boolean })
  isBookMarked?: boolean;
  @ApiProperty({
    required: false,
    type: Object,
    additionalProperties: true,
    description: 'Translations keyed by language',
  })
  translations?: Record<string, ArticleTranslationDto>;

  static toResponseDto(
    payload: Article,
    isBookMarked?: boolean,
  ): ArticleResponseDto {
    return {
      id: payload.id,
      urlThumbnail: payload.urlThumbnail,
      originalLanguage: payload.originalLanguage,
      isBookMarked: isBookMarked,
      createdAt: payload.createdAt,
      updatedAt: payload.updatedAt,
      category: CategoryResponseDto.toResponseDto(payload.categoryArticle),
      author: AuthorResponseDto.toResponseDto(payload.authorArticles),

      translations: (payload.translationArticles || []).reduce(
        (acc, t) => {
          const dto = ArticleTranslationDto.toResponseDto(t);
          if (dto && dto.language) acc[String(dto.language)] = dto;
          return acc;
        },
        {} as Record<string, ArticleTranslationDto>,
      ),
    };
  }
}

export class ArticleMapper {
  static toListReponse(data: Article[]): ArticleResponseDto[] {
    return data.map((e) => ArticleResponseDto.toResponseDto(e));
  }

  static toResponseDto(
    data: Article,
    isBookMarked?: boolean,
  ): ArticleResponseDto {
    return ArticleResponseDto.toResponseDto(data, isBookMarked);
  }
}
