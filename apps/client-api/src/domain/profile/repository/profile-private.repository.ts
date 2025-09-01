import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Profile } from '@watch/database';
import { QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import {
  ErrorHandlerService,
  InternalServerErrorException,
  ProfileError,
} from '@watch/error';
import { FilterProfileRequest, PurchasedProfileDto } from '../dto';
import { Page } from '@watch/common';

@Injectable()
export class ProfilePrivateRepository {
  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(ProfilePrivateRepository.name);
    this.logger.setContext(ProfilePrivateRepository.name);
    this.logger.log(`${ProfilePrivateRepository.name} initialized`);
  }

  async findProfileById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Profile | null> {
    try {
      this.logger.log('Finding profile by id', { id });
      let profile: Profile | null = null;

      if (queryRunner) {
        profile = await queryRunner.manager.findOne(Profile, {
          where: { id },
          relations: [
            'translations',
            'translations.wappen',
            'translations.associatedOrganization',
            'translations.noteworthyCreation',
            'translations.noteworthyOwner',
            'translations.specialiesAndCharacteristic',
          ],
        });
      } else {
        profile = await this.profileRepository
          .createQueryBuilder('profile')
          .leftJoinAndSelect('profile.translations', 'translation')
          .leftJoinAndSelect('translation.wappen', 'wappen')
          .leftJoinAndSelect(
            'translation.associatedOrganization',
            'associatedOrganization',
          )
          .leftJoinAndSelect(
            'translation.noteworthyCreation',
            'noteworthyCreation',
          )
          .leftJoinAndSelect('translation.noteworthyOwner', 'noteworthyOwner')
          .leftJoinAndSelect(
            'translation.specialiesAndCharacteristic',
            'specialiesAndCharacteristic',
          )
          .where('profile.id = :id', { id })
          .getOne();
      }
      return profile;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { id }, error.stack);
        throw error;
      } else {
        this.logger.error(
          ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
          { id },
          error.stack,
        );
        throw new InternalServerErrorException(
          ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
        );
      }
    }
  }

  /**
   * Get purchased profiles for a specific user
   * @param query Filter request with user ID and pagination
   * @returns Page of purchased profiles
   */
  async getPurchasedProfiles(query: FilterProfileRequest): Promise<Page> {
    try {
      this.logger.log('Getting purchased profiles from repository', { query });

      let searchPattern = '';
      let likePattern = '';
      if (query.keyword) {
        searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        likePattern = `%${query.keyword}%`;
      }
      // Base query with all necessary joins
      const dataQuery = `
          SELECT cp.profile_id   AS id,
                 p.thumbnail_url AS thumbnail_url,
                 COALESCE(
                         json_agg(
                                 json_build_object(
                                         'name', pt.name,
                                         'language', pt.language
                                 ) ORDER BY pt.language
                         ) FILTER(WHERE pt.id IS NOT NULL),
                         '[]' ::json
                 )               AS translations,
                 cp.purchased_at AS purchased_at
          FROM customer_profile cp
                   JOIN profile p ON cp.profile_id = p.id AND p.active = true
                   JOIN profile_translation pt ON p.id = pt.profile_id AND pt.active = true
          WHERE cp.customer_id = $1
            AND cp.active = true
            AND (
              $2::text IS NULL OR EXISTS (
                                      SELECT 1
                                      FROM profile_translation pt
                                      WHERE pt.profile_id = p.id
                                        AND pt.active = true 
                                        AND (
                                            pt.search_vector @@ to_tsquery('simple', $3)
                                            OR
                                            pt.name ILIKE $4
                                        )
                                      AND ($5::text IS NULL OR pt."language" = $5)
                                   )
                )
          GROUP BY cp.id, p.id
          ORDER BY cp.purchased_at DESC
              LIMIT $6
          OFFSET $7
      `;

      // Count query for pagination
      const countQuery = `
          SELECT COUNT(DISTINCT cp.id) as total
          FROM customer_profile cp
                   JOIN profile p ON cp.profile_id = p.id AND p.active = true
                   JOIN profile_translation pt ON p.id = pt.profile_id AND pt.active = true
          WHERE cp.customer_id = $1
            AND cp.active = true
            AND (
              $2::text IS NULL OR EXISTS (
                                      SELECT 1
                                      FROM profile_translation pt
                                      WHERE pt.profile_id = p.id
                                        AND pt.active = true 
                                        AND (
                                            pt.search_vector @@ to_tsquery('simple', $3)
                                            OR
                                            pt.name ILIKE $4
                                        )
                                      AND ($5::text IS NULL OR pt."language" = $5)
                                   )
              )
          GROUP BY cp.id, p.id
      `;
      // Count parameters
      const countParams = [
        query.currentUserId,
        query.keyword,
        searchPattern,
        likePattern,
        query.language || null,
      ];

      // Execute count query
      const countResult = await this.profileRepository.query(
        countQuery,
        countParams,
      );
      const total = parseInt(countResult[0]?.total || '0', 10);

      // Query parameters for pagination
      const offset = (query.page - 1) * query.limit;
      const limit = query.limit; // Limit to 100 for performance
      const queryParams = [...countParams, limit, offset];

      // Execute data query with pagination parameters
      const results = await this.profileRepository.query(
        dataQuery,
        queryParams,
      );

      // Transform results to DTOs
      const contents = results.map((result: any) => {
        // Parse translations JSON
        const translations = Array.isArray(result.translations)
          ? result.translations
          : JSON.parse(result.translations || '[]');

        // Create a profile-like entity object
        const profileEntity = {
          id: result.id,
          thumbnailUrl: result.thumbnail_url,
          active: result.active,
          createdAt: result.created_at,
          updatedAt: result.updated_at,
          translations: translations,
        };

        return PurchasedProfileDto.fromEntity(profileEntity);
      });

      this.logger.log('Purchased profiles retrieved successfully', {
        total,
        returned: contents.length,
        customerId: query.currentUserId,
        keyword: query.keyword,
        language: query.language,
      });

      return Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_GET_PURCHASED_PROFILES,
        error,
        { query },
      );
    }
  }
}
