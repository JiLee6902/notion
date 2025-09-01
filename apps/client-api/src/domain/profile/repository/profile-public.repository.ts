import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Page } from '@watch/common';
import { Profile } from '@watch/database';
import {
  ErrorHandlerService,
  InternalServerErrorException,
  ProfileError,
} from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { Repository } from 'typeorm';
import { FilterProfileRequest, ProfilePublicDto } from '../dto';
import { ProfilePreviewResponse } from '../dto/profile-preview.dto';

@Injectable()
export class ProfilePublicRepository {
  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfilePublicRepository.name);
    this.errorHandlerService.setContext(ProfilePublicRepository.name);
    this.logger.log(`${ProfilePublicRepository.name} initialized`);
  }

  async filter(query: FilterProfileRequest): Promise<Page> {
    try {
      this.logger.log('Filtering profiles', { query });
      const queryBuilder = this.profileRepository
        .createQueryBuilder('profile')
        .select([
          'profile.id',
          'profile.active',
          'profile.thumbnailUrl',
          'profile.createdAt',
          'profile.updatedAt',
          'profile.createdBy',
          'profile.updatedBy',
        ]);

      // Left join with translations to ensure they are loaded
      queryBuilder.leftJoinAndSelect('profile.translations', 'translations');

      // If customerId is provided, check if the profile is bought by the customer
      if (query.currentUserId) {
        queryBuilder
          .leftJoin(
            'profile.customerProfiles',
            'customerProfiles',
            'customerProfiles.customer_id = :customerId AND customerProfiles.deleted_at IS NULL',
            { customerId: query.currentUserId },
          )
          .addSelect(
            `
          CASE
            WHEN customerProfiles.id IS NOT NULL THEN TRUE
            ELSE FALSE
          END`,
            'isPurchased',
          );
      }

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        if (searchPattern) {
          queryBuilder.where(
            "profile.search_vector @@ to_tsquery('simple', :searchPattern)",
            { searchPattern },
          );
        }
      }

      queryBuilder
        .orderBy(`profile.${query.sort_by}`, query.sort_direction)
        .skip((query.page - 1) * query.limit)
        .take(query.limit);

      const { entities, raw } = await queryBuilder.getRawAndEntities();

      const total = await queryBuilder.getCount();

      const contents = entities.map((entity) => {
        const index = raw.findIndex((item) => item.profile_id === entity.id);
        const content = raw[index];
        const isPurchased =
          content?.isPurchased === true || content?.isPurchased === 'true';

        return ProfilePublicDto.fromEntity(entity, isPurchased);
      });

      return Page.map(contents, total, query);
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { query }, error.stack);
        throw error;
      } else {
        this.logger.error(
          ProfileError.ERROR_WHILE_FILTER_PROFILES,
          { query },
          error.stack,
        );
        throw new InternalServerErrorException(
          ProfileError.ERROR_WHILE_FILTER_PROFILES,
        );
      }
    }
  }

  async findProfilePreviewById(id: string): Promise<ProfilePreviewResponse> {
    this.logger.log(`Profile preview found with id ${id}`);
    try {
      const baseQuery = `
          SELECT p.id,
                 p.active,
                 p.thumbnail_url                                      AS thumbnailUrl,
                 p.created_at                                         AS createdAt,
                 p.updated_at                                         AS updatedAt,
                 false                                                AS isPurchased,
                 COALESCE(translations.translations_json, '[]'::json) AS translations
          FROM profile p
            LEFT JOIN LATERAL (
              SELECT json_agg(
                             json_build_object(
                                     'id', pt.id,
                                     'name', pt.name,
                                     'price', pt.price,
                                     'priceCurrency', pt.price_currency,
                                     'language', pt.language,
                                     'profileId', pt.profile_id,
                                     'active', pt.active,
                                     'companyName', pt.company_name,
                                     'locationOfHeadquarters', pt.location_of_headquarters,
                                     'companyPhoneticPronunciation',
                                     pt.company_phonetic_pronunciation,
                                     'companyIpaPronunciation',
                                     pt.company_ipa_pronunciation,
                                     'companyWhatTheNameMeans',
                                     pt.company_what_the_name_means,
                                     'companyAlsoKnownAs',
                                     pt.company_also_known_as,
                                     'companyFounders', pt.company_founders,
                                     'companyFounded', pt.company_founded,
                                     'companyCurrentlyBasedIn',
                                     pt.company_currently_based_in,
                                     'companyYearsOfExistence',
                                     pt.company_years_of_existence,
                                     'companyWatchesMadeIn',
                                     pt.company_watches_made_in,
                                     'companyStatus', pt.company_status,
                                     'companyOwnerOrParentCompany',
                                     pt.company_owner_or_parent_company,
                                     'companyPreviousOwner',
                                     pt.company_previous_owner,
                                     'wappen', wappen_translations.wappen_json
                             )
                     ) as translations_json
              FROM profile_translation pt
                       LEFT JOIN LATERAL (
                  SELECT json_agg(
                                 json_build_object(
                                         'id', pt.id,
                                         'action', ptw.action,
                                         'cityName', ptw.city_name,
                                         'thumbnailUrl', ptw.thumbnail_url
                                 )
                         ) as wappen_json
                  FROM profile_translation_wappen ptw
                  WHERE ptw.profile_translation_id = pt.id
                    AND ptw.active = true
                      ) wappen_translations ON true
              WHERE pt.profile_id = '${id}'
                AND pt.active = true
                  ) translations ON true
          WHERE p.active = true
            and p.id = '${id}'
      `;
      const rawResult = await this.profileRepository.query(baseQuery);

      return ProfilePreviewResponse.fromRawEntity(rawResult[0]);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
        error,
        { id },
      );
    }
  }
}
