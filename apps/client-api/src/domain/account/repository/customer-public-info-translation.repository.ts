import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerPublicInfoTranlation } from '@watch/database/entities/customer-public-info-tranlation.entity';
import { AccountError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { QueryRunner, Repository } from 'typeorm';
import { Glossary } from '@watch/database';

@Injectable()
export class CustomerPublicInfoTranslationRepository {
  constructor(
    @InjectRepository(CustomerPublicInfoTranlation)
    private readonly customerPublicInfoTranslationRepo: Repository<CustomerPublicInfoTranlation>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(
      CustomerPublicInfoTranslationRepository.name,
    );
    this.logger.setContext(CustomerPublicInfoTranslationRepository.name);
  }

  async findByLanguageAndCustomerPublicInfoId(
    language: string,
    customerPublicInfoId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<CustomerPublicInfoTranlation | null> {
    this.logger.log(
      'Finding translation by language and customer public info ID',
      {
        language,
        customerPublicInfoId,
      },
    );
    try {
      if (queryRunner) {
        return await queryRunner.manager.findOne(CustomerPublicInfoTranlation, {
          where: {
            customerPublicInfo: { id: customerPublicInfoId },
            language,
          },
        });
      }
      return await this.customerPublicInfoTranslationRepo.findOne({
        where: {
          customerPublicInfo: { id: customerPublicInfoId },
          language,
        },
      });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_GETTING_CUSTOMER_PUBLIC_INFO_TRANSLATION,
        error,
        { language, customerPublicInfoId },
      );
    }
  }

  async create(
    translation: Partial<CustomerPublicInfoTranlation>,
    queryRunner: QueryRunner | null = null,
  ) {
    this.logger.log('Creating customer public info translation', {
      translation,
    });
    try {
      if (queryRunner) {
        return await queryRunner.manager.save(
          CustomerPublicInfoTranlation,
          translation,
        );
      }
      return await this.customerPublicInfoTranslationRepo.save(translation);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CREATE_CUSTOMER_PUBLIC_INFO,
        error,
        { translation },
      );
    }
  }

  async update(
    id: string,
    translation: Partial<CustomerPublicInfoTranlation>,
    queryRunner: QueryRunner | null = null,
  ) {
    this.logger.log('Updating customer public info translation', {
      translation,
    });
    try {
      if (queryRunner) {
        return await queryRunner.manager.update(
          CustomerPublicInfoTranlation,
          id,
          translation,
        );
      }
      return await this.customerPublicInfoTranslationRepo.update(
        id,
        translation,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CREATE_CUSTOMER_PUBLIC_INFO,
        error,
        { translation },
      );
    }
  }
}
