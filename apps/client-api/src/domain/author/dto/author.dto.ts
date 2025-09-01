import { ApiProperty } from '@nestjs/swagger';
import { RequestPaging, ValueLabelResponse } from '@watch/common';
import { Author, AuthorArticleTranslation } from '@watch/database';
import { IsOptional, IsString } from 'class-validator';

export class FilterAuthorQueryRequest extends RequestPaging {
  @ApiProperty({
    description: 'Search keyword for filtering authors',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;
}

export class AuthorTranslationDto {
  id: string;
  name: string;
  description: string;
  favoriteEra?: string;
  grail?: string;
  onePickFromCollection?: string;
  hotTake?: string;
  pastimeAndPassion?: string[];
  locations?: string[];
  occupation?: string;
}

export class AuthorResponseDto {
  id: string;
  urlAvatar: string;
  customer: ValueLabelResponse | null;
  favoriteErasOfWatchMaking?: string[];
  favoriteStyles?: string[];
  preferredCaseSize?:
    | {
        from: number;
        to: number;
      }
    | undefined;
  wristCircumference?: number | undefined;
  wristCircumferenceUnit: string;
  translations: { [key: string]: AuthorTranslationDto };
}

export class AuthorArticleMapper {
  static toDtoResponse(author: Author): AuthorResponseDto {
    const authorResponse = new AuthorResponseDto();
    authorResponse.id = author.id;
    authorResponse.urlAvatar = author.urlAvatar;
    authorResponse.favoriteErasOfWatchMaking = author.favoriteErasOfWatchMaking;
    authorResponse.favoriteStyles = author.favoriteStyles;
    authorResponse.preferredCaseSize = author.preferredCaseSize;
    authorResponse.wristCircumference = author.wristCircumference;
    authorResponse.wristCircumferenceUnit = author.wristCircumferenceUnit;

    authorResponse.customer = author.customer
      ? ValueLabelResponse.from(author.customer?.id, author.customer?.username)
      : null;
    const translations: { [key: string]: AuthorTranslationDto } = {};
    if (author.authorArticleTranslations) {
      for (const translation of author.authorArticleTranslations) {
        if (translation && translation.language) {
          translations[translation.language] =
            AuthorArticleMapper.toDtoTranslationReponse(translation);
        }
      }
    }
    authorResponse.translations = translations;
    return authorResponse;
  }

  static toListResponse(authors: Author[]): AuthorResponseDto[] {
    return authors.map((author) => AuthorArticleMapper.toDtoResponse(author));
  }

  static toDtoTranslationReponse(
    data: AuthorArticleTranslation,
  ): AuthorTranslationDto {
    const tranlationDto = new AuthorTranslationDto();
    tranlationDto.id = data.id;
    tranlationDto.description = data.description;
    tranlationDto.favoriteEra = data.favoriteEra;
    tranlationDto.grail = data.grail;
    tranlationDto.hotTake = data.hotTake;
    tranlationDto.name = data.name;
    tranlationDto.onePickFromCollection = data.onePickFromCollection;
    tranlationDto.pastimeAndPassion = data.pastimeAndPassion;
    tranlationDto.occupation = data.occupation;
    tranlationDto.locations = data.locations;

    return tranlationDto;
  }
}
