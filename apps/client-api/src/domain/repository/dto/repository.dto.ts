import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  generateExampleForTranslations,
  HeaderItem,
  IsStringCustom,
  Language,
  RequestPaging,
  scanHtmlContent,
} from '@watch/common';
import {
  RepoSection,
  RepoSubSection,
} from '@watch/common/enum/repository.enum';
import { RepositoryData, RepositoryTranslation } from '@watch/database';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';

export class RepositoryTranslationDto {
  @ApiProperty({
    description: 'Title of the repository in this language',
  })
  title: string;

  @ApiProperty({
    description: 'Content of the repository',
  })
  content?: string;

  @ApiProperty({
    description: 'Check if the repository is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the repository',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the repository',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Headers',
  })
  headers: HeaderItem[];

  static fromEntity(entity: RepositoryTranslation): RepositoryTranslationDto {
    const dto = new RepositoryTranslationDto();
    const { modifiedContent, headers } = scanHtmlContent(entity.content);
    dto.title = entity.title;
    dto.content = modifiedContent;
    dto.active = entity.active;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    dto.headers = headers;
    return dto;
  }
}

export class RepositoryPublicDto {
  @ApiProperty({
    description: 'ID of the repository',
    type: String,
  })
  id: string;

  @ApiProperty({
    description: 'is book marked',
    type: Boolean,
  })
  isBookmarked?: boolean;

  @ApiProperty({
    description: 'Url thumbnail of the repository',
    type: Array<string>,
  })
  urlThumbnails: string[];

  @ApiProperty({
    description: 'Type of the section',
    enum: RepoSection,
  })
  @IsEnum(RepoSection)
  section: RepoSection;

  @ApiProperty({
    description: 'Type of the sub section',
    enum: RepoSubSection,
  })
  @IsEnum(RepoSubSection)
  subSection: RepoSubSection;

  @ApiProperty({
    description: 'Translations of the repository',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(RepositoryTranslationDto) },
    example: generateExampleForTranslations(RepositoryTranslationDto),
  })
  translations: Record<string, RepositoryTranslationDto>;

  @ApiProperty({
    description: 'Check if the repository is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the repository',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the repository',
  })
  updatedAt: Date;

  constructor(entity: RepositoryWithBookmarkDto) {
    this.id = entity.id;
    this.active = entity.active;
    this.urlThumbnails = entity.urlThumbnails;
    this.section = entity.section;
    this.subSection = entity.subSection;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
    this.isBookmarked = entity.isBookmarked;

    this.translations = {};

    if (Array.isArray(entity.repositoryTranslations)) {
      for (const t of entity.repositoryTranslations) {
        this.translations[t.language] = RepositoryTranslationDto.fromEntity(t);
      }
    }
  }

  static fromEntity(entity: RepositoryWithBookmarkDto): RepositoryPublicDto {
    return new RepositoryPublicDto(entity);
  }
}

export class RepositoryLatestResponseDto extends RepositoryPublicDto {
  @ApiProperty({
    description: 'Branch of the repository as [section, subSection]',
    type: [String],
    example: ['art', 'ART_HISTORY'],
  })
  breadcrumb: [RepoSection, RepoSubSection];

  constructor(entity: RepositoryData) {
    super(entity);
    this.breadcrumb = [entity.section, entity.subSection];
  }

  static fromEntity(entity: RepositoryData): RepositoryLatestResponseDto {
    return new RepositoryLatestResponseDto(entity);
  }
}

export class RepositoryWithBookmarkDto extends RepositoryData {
  isBookmarked?: boolean;
}

export class FilterRepositoryRequest extends RequestPaging {
  @ApiProperty({ required: false })
  keyword?: string;

  @ApiProperty({ required: false, enum: RepoSection })
  @IsEnum(RepoSection)
  @IsOptional()
  section?: RepoSection;

  @ApiProperty({ required: false, enum: RepoSubSection })
  @IsEnum(RepoSubSection)
  @IsOptional()
  subSection?: RepoSubSection;
}

export class SearchRepositoryRequest extends FilterRepositoryRequest {
  @ApiProperty({ required: true })
  @IsStringCustom({
    required: true,
    minLength: 2,
    maxLength: 100,
  })
  searchTerm: string;
}

export class FilterLatestRepositoryRequest {
  @ApiProperty({
    description: 'Number of items',
    example: 5,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit: number = 10;

  @ApiProperty({
    description: 'Language for the response',
    enum: Language,
    required: false,
  })
  @IsOptional()
  @IsEnum(Language)
  language?: Language = Language.EN;
}
