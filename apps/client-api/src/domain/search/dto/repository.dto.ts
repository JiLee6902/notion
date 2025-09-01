import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { generateExampleForTranslations, Language } from '@watch/common';

export class RepositoryTranslationGlobalSearchResponse {
  @ApiProperty({
    description: 'Title of the repository in this language',
  })
  title: string;

  @ApiProperty({
    description: 'Language of the repository translation',
  })
  language: Language;

  @ApiProperty({
    description: 'Check if the repository translation is active',
  })
  active: boolean;

  static fromEntity(entity: any): RepositoryTranslationGlobalSearchResponse {
    const dto = new RepositoryTranslationGlobalSearchResponse();
    dto.title = entity.title;
    dto.language = entity.language;
    dto.active = entity.active;
    return dto;
  }
}

export class RepositoryGlobalSearchResponse {
  @ApiProperty({
    description: 'ID of the repository',
  })
  id: string;

  @ApiProperty({
    description: 'Url thumbnail of the repository',
  })
  urlThumbnail: string;

  @ApiProperty({
    description: 'Translations of the repository',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(RepositoryTranslationGlobalSearchResponse),
    },
    example: generateExampleForTranslations(
      RepositoryTranslationGlobalSearchResponse,
    ),
  })
  translations: Record<string, RepositoryTranslationGlobalSearchResponse>;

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

  constructor(entity: any) {
    this.id = entity.id;
    this.urlThumbnail = entity.urlthumbnail;
    this.active = entity.active;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;

    this.translations = {};

    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] =
          RepositoryTranslationGlobalSearchResponse.fromEntity(t);
      }
    }
  }

  static fromEntity(entity: any): RepositoryGlobalSearchResponse {
    return new RepositoryGlobalSearchResponse(entity);
  }
}
