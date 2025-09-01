import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Language, MailType } from '@watch/common';
import { CustomerPublicInfo, CustomerStatus } from '@watch/database';
import { Customer } from '@watch/database/entities/customer.entity';
import {
  AccountError,
  ErrorHandlerService,
  NotFoundException,
} from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { RedisService } from '@watch/redis';
import * as bcrypt from 'bcrypt';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import {
  AccountDto,
  ChangePasswordRequest,
  CustomerPublicInfoDto,
  DeleteAccountRequest,
  RecoverPasswordRequest,
  UpdateAccountDto,
  UpdateCustomerPublicInfoDto,
} from '../dto';
import {
  AccountRepository,
  CustomerPublicInfoRepository,
  CustomerPublicInfoTranslationRepository,
} from '../repository';
import { CustomerTokenService } from './customer-token.service';

@Injectable()
export class AccountService {
  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly customerPublicInfoRepository: CustomerPublicInfoRepository,
    private readonly customerPublicInfoTranslationRepository: CustomerPublicInfoTranslationRepository,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly redisService: RedisService,
    private readonly jwtService: JwtService,
    private readonly customerTokenService: CustomerTokenService,
  ) {
    this.logger.setContext(AccountService.name);
    this.errorHandlerService.setContext(AccountService.name);
  }

  /**
   * Private helper method to check if an account exists by customer ID
   * @param customerId The ID of the customer
   * @param queryRunner Optional query runner for transaction support
   * @throws NotFoundException if account does not exist
   */
  private async checkAccountExists(
    customerId: string,
    queryRunner: any = null,
  ): Promise<void> {
    const existingAccount = await this.accountRepository.existsByCustomerId(
      customerId,
      queryRunner,
    );
    if (!existingAccount) {
      throw new NotFoundException(AccountError.ACCOUNT_NOT_FOUND);
    }
  }

  /**
   * Get account information by user ID
   * @param customerId The ID of the user
   * @returns Account information
   */
  async getAccountByUserId(customerId: string): Promise<AccountDto> {
    this.logger.log('Getting account by user ID', { customerId });
    try {
      const account =
        await this.accountRepository.findAccountByUserId(customerId);
      if (!account) {
        throw new NotFoundException(AccountError.ACCOUNT_NOT_FOUND);
      }
      return AccountDto.fromEntity(account);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_GET_ACCOUNT,
        error,
        { customerId },
      );
    }
  }

  /**
   * Update account information
   * @param customerId The ID of the user
   * @param updateAccountDto The data to update
   * @returns Updated account information
   */
  async updateAccount(
    customerId: string,
    updateAccountDto: UpdateAccountDto,
  ): Promise<AccountDto> {
    this.logger.log('Updating account', { customerId, updateAccountDto });
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.checkAccountExists(customerId, queryRunner);
      const accountPartial = updateAccountDto.toPartial();
      await this.accountRepository.updateAccount(customerId, accountPartial);
      await queryRunner.commitTransaction();
      return await this.getAccountByUserId(customerId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_UPDATE_ACCOUNT,
        error,
        { customerId, updateAccountDto },
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update customer public information
   * @param customerId The ID of the user
   * @param updateDto The data to update
   * @returns Updated customer public information
   */
  async updateCustomerPublicInfo(
    customerId: string,
    updateDto: UpdateCustomerPublicInfoDto,
  ): Promise<CustomerPublicInfoDto> {
    this.logger.log('Updating customer public info', { customerId, updateDto });
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      await this.checkAccountExists(customerId, queryRunner);

      const publicProfilePartial = updateDto.toPartial();
      const { translations, ...publicProfileData } = publicProfilePartial;

      // Separate CustomerPublicInfo and CustomerPublicInfoTranslation operations
      const publicInfoId = await this.createOrUpdateCustomerPublicInfoEntity(
        customerId,
        publicProfileData,
        queryRunner,
      );
      await this.createOrUpdateAccountPublicInfoTranslations(
        publicInfoId!,
        translations,
        queryRunner,
      );

      await queryRunner.commitTransaction();
      return await this.getAccountPublicInfo(customerId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_UPDATE_CUSTOMER_PUBLIC_INFO,
        error,
        { customerId, updateDto },
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Private method to update CustomerPublicInfo entity (non-translatable fields)
   * @param customerId The ID of the user
   * @param customerPublicInfoPartial The data to update
   * @param queryRunner Query runner for transaction support
   */
  private async createOrUpdateCustomerPublicInfoEntity(
    customerId: string,
    customerPublicInfoPartial: Partial<CustomerPublicInfo>,
    queryRunner: QueryRunner,
  ): Promise<string | null> {
    this.logger.log('Updating customer public info entity', { customerId });

    // Check if customer public info exists
    const existingPublicInfo =
      await this.customerPublicInfoRepository.getByCustomerId(customerId);

    let id = existingPublicInfo ? existingPublicInfo.id : null;

    if (!existingPublicInfo) {
      id = await this.customerPublicInfoRepository.create(
        customerId,
        customerPublicInfoPartial,
        queryRunner,
      );
    } else {
      // Update existing public info
      await this.customerPublicInfoRepository.update(
        customerId,
        customerPublicInfoPartial,
        queryRunner,
      );
    }
    this.logger.log('Customer public info entity updated', { customerId, id });
    return id;
  }

  /**
   * Process glossary translations
   * @param customerPublicInfoId The ID of the customer public info
   * @param translations Translations to process
   * @param queryRunner Query runner to use for database operations
   */
  private async createOrUpdateAccountPublicInfoTranslations(
    customerPublicInfoId: string,
    translations: Array<{ language: string; [key: string]: any }>,
    queryRunner: QueryRunner,
  ): Promise<void> {
    // Process each language in translations
    await Promise.all(
      Object.entries(translations).map(async ([langStr, translationData]) => {
        // Convert string to Language enum
        const langEnum = langStr as unknown as Language;

        // Validate language code
        if (!Object.values(Language).includes(langEnum)) {
          throw new Error(`Invalid language code: ${langStr}`);
        }

        const existing =
          await this.customerPublicInfoTranslationRepository.findByLanguageAndCustomerPublicInfoId(
            langEnum,
            customerPublicInfoId,
            queryRunner,
          );

        if (existing) {
          // Update existing translation
          await this.customerPublicInfoTranslationRepository.update(
            existing.id,
            translationData,
            queryRunner,
          );
        } else {
          // Create a new translation
          translationData.customerPublicInfo = { id: customerPublicInfoId };
          translationData.language = langEnum;
          await this.customerPublicInfoTranslationRepository.create(
            translationData,
            queryRunner,
          );
        }
      }),
    );
  }

  async getAccountPublicInfo(
    customerId: string,
  ): Promise<CustomerPublicInfoDto> {
    this.logger.log('Getting customer public info', { customerId });
    try {
      const publicInfo =
        await this.customerPublicInfoRepository.getByCustomerId(customerId);
      if (!publicInfo) {
        throw new NotFoundException(AccountError.PUBLIC_INFO_NOT_FOUND);
      }
      return CustomerPublicInfoDto.fromEntity(publicInfo);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_GET_ACCOUNT_PUBLIC_INFO,
        error,
        { customerId },
      );
    }
  }

  /**
   * Change account password and invalidate all tokens
   * @param customerId The ID of the user
   * @param changePasswordRequest The password change data
   * @param currentAccessToken Current access token (optional, for immediate blacklist)
   * @returns Success message
   */
  async changePassword(
    customerId: string,
    changePasswordRequest: ChangePasswordRequest,
    currentAccessToken?: string,
  ): Promise<{ message: string }> {
    this.logger.log('Changing password', { customerId });

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.startTransaction();

    try {
      // Step 1: Get customer
      const customer = await this.getCustomerById(customerId, queryRunner);

      // Step 2: Validate old password
      await this.validateOldPassword(
        changePasswordRequest.oldPassword,
        customer.password,
      );

      // Step 3: Validate new password confirmation
      this.validatePasswordConfirmation(
        changePasswordRequest.newPassword,
        changePasswordRequest.confirmNewPassword,
      );

      // Step 4: Check if new password is different from old password
      await this.validateNewPasswordDifferent(
        changePasswordRequest.newPassword,
        customer.password,
      );

      // Step 5: Hash new password
      const hashedPassword = await this.hashPassword(
        changePasswordRequest.newPassword,
      );

      // Step 6: Update password in database
      await this.updateCustomerPassword(
        customerId,
        hashedPassword,
        queryRunner,
      );

      // Step 7: Delete all refresh tokens from database
      await this.deleteAllCustomerRefreshTokens(customerId, queryRunner);

      // Step 8: Set last valid time in Redis to invalidate all access tokens
      await this.invalidateAllAccessTokens(customerId);

      // Step 9: Optionally blacklist current access token immediately
      if (currentAccessToken) {
        await this.blacklistCurrentAccessToken(customerId, currentAccessToken);
      }

      await queryRunner.commitTransaction();

      this.logger.log(
        'Password changed and all tokens invalidated successfully',
        { customerId },
      );
      return { message: 'Password changed successfully. Please login again.' };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CHANGE_PASSWORD,
        error,
        { customerId },
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Delete all customer refresh tokens from database
   */
  private async deleteAllCustomerRefreshTokens(
    customerId: string,
    queryRunner: QueryRunner,
  ): Promise<void> {
    this.logger.log('Deleting all refresh tokens for customer', { customerId });

    try {
      // Use CustomerTokenService to revoke all refresh tokens
      await this.customerTokenService.revokeAllCustomerRefreshTokens(
        customerId,
        queryRunner,
      );

      this.logger.log('All refresh tokens deleted successfully for customer', {
        customerId,
      });
    } catch (error) {
      this.logger.error('Error deleting customer refresh tokens', {
        customerId,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Set last valid time in Redis to invalidate all access tokens issued before this time
   */
  private async invalidateAllAccessTokens(customerId: string): Promise<void> {
    try {
      const currentTimestamp = Math.floor(Date.now() / 1000); // Current time in seconds
      await this.redisService.setLastValidTime(customerId, currentTimestamp);

      this.logger.log('Set last valid time for customer', {
        customerId,
        lastValidTime: currentTimestamp,
      });
    } catch (error) {
      this.logger.error('Error setting last valid time', {
        customerId,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Blacklist current access token immediately
   */
  private async blacklistCurrentAccessToken(
    customerId: string,
    accessToken: string,
  ): Promise<void> {
    try {
      // Use JwtService to decode token (CustomerTokenService doesn't have a decode method)
      // In a future update, we could add a decode method to CustomerTokenService
      const decoded = this.jwtService.decode(accessToken) as any;

      if (decoded && decoded.jti && decoded.exp) {
        const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);

        if (expiresIn > 0) {
          await this.redisService.addCustomerTokenToBlacklist(
            customerId,
            decoded.jti,
            expiresIn,
          );

          this.logger.log('Current access token blacklisted', {
            customerId,
            jti: decoded.jti,
            expiresIn,
          });
        }
      }
    } catch (error) {
      this.logger.error('Error blacklisting current access token', {
        customerId,
        error: error.message,
      });
      // Don't throw here, blacklisting current token is optional
    }
  }

  /**
   * Get customer by ID with transaction support
   */
  private async getCustomerById(
    customerId: string,
    queryRunner: QueryRunner,
  ): Promise<Customer> {
    const customer = await queryRunner.manager.findOne(Customer, {
      where: { id: customerId },
    });

    if (!customer) {
      throw new BadRequestException(AccountError.ACCOUNT_NOT_FOUND);
    }

    return customer;
  }

  /**
   * Validate old password against stored password
   */
  private async validateOldPassword(
    oldPassword: string,
    storedPassword: string,
  ): Promise<void> {
    const isOldPasswordValid = await bcrypt.compare(
      oldPassword,
      storedPassword,
    );

    if (!isOldPasswordValid) {
      throw new BadRequestException(AccountError.INCORRECT_CURRENT_PASSWORD);
    }
  }

  /**
   * Validate new password confirmation matches new password
   */
  private validatePasswordConfirmation(
    newPassword: string,
    confirmNewPassword: string,
  ): void {
    if (newPassword !== confirmNewPassword) {
      throw new BadRequestException(AccountError.CONFIRM_PASSWORD_MISMATCH);
    }
  }

  /**
   * Validate new password is different from old password
   */
  private async validateNewPasswordDifferent(
    newPassword: string,
    oldPasswordHash: string,
  ): Promise<void> {
    const isSamePassword = await bcrypt.compare(newPassword, oldPasswordHash);

    if (isSamePassword) {
      throw new BadRequestException(AccountError.NEW_PASSWORD_SAME_AS_OLD);
    }
  }

  /**
   * Hash password with bcrypt
   */
  private async hashPassword(password: string): Promise<string> {
    const saltRounds = 10; // Increased from 10 for better security
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Update customer password in database
   */
  private async updateCustomerPassword(
    customerId: string,
    hashedPassword: string,
    queryRunner: QueryRunner,
  ): Promise<void> {
    await queryRunner.manager.update(
      Customer,
      { id: customerId },
      {
        password: hashedPassword,
        updatedAt: new Date(),
      },
    );
  }

  /**
   * Delete account
   * @param customerId The ID of the user
   * @param deleteAccountDto The account deletion data
   * @returns Success message with deletion date
   */
  async deleteAccount(
    customerId: string,
    deleteAccountDto: DeleteAccountRequest,
  ): Promise<{ message: string; deletionDate: Date }> {
    this.logger.log('Deleting account', { customerId });

    // Start transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Get customer
      const customer = await this.getCustomerById(customerId, queryRunner);

      // Calculate deletion date (30 days from now)
      const scheduledDeleteAt = new Date();
      scheduledDeleteAt.setDate(scheduledDeleteAt.getDate() + 30);

      // Soft delete the account
      await this.customerRepository.update(
        { id: customerId },
        {
          active: false,
          scheduledDeleteAt: scheduledDeleteAt,
          updatedAt: new Date(),
          status: CustomerStatus.DELETED,
        },
      );

      // Cancel ongoing orders (would be implemented here)
      // ...

      await queryRunner.commitTransaction();

      return {
        message:
          'Account scheduled for deletion. It will be permanently deleted on the specified date.',
        deletionDate: scheduledDeleteAt,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_DELETE_ACCOUNT,
        error,
        { customerId },
      );
    } finally {
      await queryRunner.release();
    }
  }

  async recoverPassword(request: RecoverPasswordRequest) {
    try {
      const { email, newPassword, confirmNewPassword, sessionId } = request;

      const redisKey = `session-${MailType.VERIFY_RESET_PASSWORD}:${email}`;
      const redisValue = await this.redisService.get(redisKey);
      if (!redisValue || redisValue !== sessionId) {
        throw new BadRequestException(AccountError.INVALID_RECOVERY_SESSION);
      }
      if (newPassword !== confirmNewPassword) {
        throw new BadRequestException(AccountError.CONFIRM_PASSWORD_MISMATCH);
      }
      const customer = await this.customerRepository.findOne({
        where: { email },
      });
      if (!customer) {
        throw new BadRequestException(AccountError.ACCOUNT_NOT_FOUND);
      }
      await this.redisService.del(redisKey);
      const hashedPassword = await this.hashPassword(newPassword);
      await this.accountRepository.updateAccount(customer.id, {
        password: hashedPassword,
      });
      return { id: customer.id };
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_RECOVER_PASSWORD,
        error,
        { request },
      );
    }
  }
}
