import { HttpException, Injectable } from '@nestjs/common';
import { MailType } from '@watch/common';
import { Customer } from '@watch/database';
import {
  AuthError,
  InternalServerErrorException,
  UnauthorizedException,
} from '@watch/error';
import { KafkaProducerService, KafkaTopic } from '@watch/kafka-core';
import { AppLoggerService } from '@watch/logger';
import { RedisService } from '@watch/redis';
import * as bcrypt from 'bcrypt';
import { DataSource, QueryRunner } from 'typeorm';
import {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RegisterRequest,
  RegisterResponse,
} from '../dto';
import { AuthRepository } from '../repository';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  constructor(
    private authRepository: AuthRepository,
    private readonly tokenService: TokenService,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly redisService: RedisService,
    private readonly kafkaProducer: KafkaProducerService,
  ) {
    this.logger.setContext(AuthService.name);
    this.logger.log('Auth Service initialized');
  }

  async login(loginRequest: LoginRequest): Promise<LoginResponse> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(
        `Attempting login for customer: ${loginRequest.username}`,
      );
      const { username, password } = loginRequest;

      const customer = await this.validateCustomer(
        username,
        password,
        queryRunner,
      );

      await this.tokenService.revokeAllCustomerRefreshTokens(
        customer.id,
        queryRunner,
      );

      const [accessToken, refreshToken] = await Promise.all([
        this.tokenService.generateAccessToken(customer),
        this.tokenService.generateRefreshToken(customer, queryRunner),
      ]);

      await queryRunner.commitTransaction();

      return new LoginResponse(accessToken, refreshToken, customer.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { email: loginRequest.username },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_LOGIN,
          { username: loginRequest.username },
          error.stack,
        );
        throw new InternalServerErrorException(AuthError.ERROR_WHILE_LOGIN);
      }
    } finally {
      await queryRunner.release();
    }
  }

  async validateCustomer(
    username: string,
    password: string,
    queryRunner: QueryRunner,
  ): Promise<Customer> {
    try {
      this.logger.log(`Validating customer credentials for: ${username}`);

      const customer = await this.authRepository.findCustomerByUsername(
        username,
        queryRunner,
      );
      if (!customer) {
        throw new UnauthorizedException(
          AuthError.CUSTOMER_USERNAME_IS_NOT_EXIST,
        );
      }

      const isValidPassword = await bcrypt.compare(password, customer.password);
      if (!isValidPassword) {
        throw new UnauthorizedException(AuthError.INVALID_USERNAME_OR_PASSWORD);
      }

      this.logger.log(`Customer validated successfully: ${customer.id}`);
      return customer;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { username }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_VALIDATE_EMPLOYEE,
          { username },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_VALIDATE_EMPLOYEE,
        );
      }
    }
  }

  /**
   * Register a new customer with the given email and password
   * @param registerRequest The request body containing the email and password
   * @returns A response containing the newly registered customer's email
   * @throws UnauthorizedException if the email already exists
   * @throws InternalServerErrorException if any other error occurs
   */
  async register(registerRequest: RegisterRequest): Promise<RegisterResponse> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`Attempting register for customer`, {
        email: registerRequest.email,
      });
      const { username, password, confirmPassword, sessionId } =
        registerRequest;
      const storedSessionId = await this.redisService.get(
        `session_register_account:${registerRequest.email}`,
      );
      if (!storedSessionId || storedSessionId !== sessionId) {
        throw new UnauthorizedException(AuthError.SESSION_ID_INVALID);
      }

      // Check if password and confirmPassword match
      const isPasswordMatching = password === confirmPassword;
      if (!isPasswordMatching) {
        throw new UnauthorizedException(AuthError.CONFIRM_PASSWORD_NOT_MATCH);
      }

      // Check if the username already exists
      const isUsernameExist = await this.authRepository.existCustomerByUsername(
        username,
        queryRunner,
      );
      if (isUsernameExist) {
        throw new UnauthorizedException(AuthError.CUSTOMER_USERNAME_IS_EXIST);
      }

      // Check if the email already exists
      const isEmailExist = await this.authRepository.findCustomerByEmail(
        registerRequest.email,
        queryRunner,
      );

      if (isEmailExist) {
        throw new UnauthorizedException(
          isEmailExist.deletedAt
            ? AuthError.EMAIL_ALREADY_REMOVE
            : AuthError.EMAIL_ALREADY_EXIST,
        );
      }

      await this.authRepository.createCustomer(
        await registerRequest.toPartial(),
        queryRunner,
      );

      await queryRunner.commitTransaction();
      const notificationPayload = {
        email: registerRequest.email,
        type: MailType.WELCOME,
        context: { givenName: registerRequest.givenName },
      };
      this.kafkaProducer.emit(
        KafkaTopic.NOTIFICATION_CREATED,
        notificationPayload,
      );

      return new RegisterResponse(username);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { email: registerRequest.email },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_REGISTER,
          { email: registerRequest.email },
          error.stack,
        );
        throw new InternalServerErrorException(AuthError.ERROR_WHILE_REGISTER);
      }
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Log out the customer by revoking all refresh tokens and blacklisting the access token
   * @param customerId The ID of the customer
   * @param accessToken The access token to be blacklisted
   */
  async logout(customerId: string, accessToken: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`Attempting logout for customer`, { customerId });

      await this.tokenService.revokeAllCustomerRefreshTokens(
        customerId,
        queryRunner,
      );

      await this.addTokenToBlackList(customerId, accessToken);

      await queryRunner.commitTransaction();
      this.logger.log(`Logout successful for customer`, { customerId });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { customerId }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_LOGOUT,
          { customerId },
          error.stack,
        );
        throw new InternalServerErrorException(AuthError.ERROR_WHILE_LOGOUT);
      }
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Add the access token to the blacklist
   * @param customerId The ID of the customer
   * @param accessToken The access token to be blacklisted
   */
  private async addTokenToBlackList(customerId: string, accessToken: string) {
    this.logger.log(`Adding access token to blacklist for customer`, {
      customerId,
    });
    const expiresIn =
      parseInt(
        process.env.JWT_ACCESS_EXPIRATION_MILLISECONDS || '3600000',
        10,
      ) / 1000;
    await this.redisService.addCustomerTokenToBlacklist(
      customerId,
      accessToken,
      expiresIn,
    );
  }

  async refresh(
    refreshTokenRequest: RefreshTokenRequest,
  ): Promise<LoginResponse> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`Attempting refresh for customer`, {
        refreshTokenRequest,
      });

      // Validate the refresh token
      if (!refreshTokenRequest.refreshToken) {
        throw new UnauthorizedException(AuthError.INVALID_REFRESH_TOKEN);
      }

      // Verify the refresh token signature
      try {
        this.tokenService.jwtService.verify(refreshTokenRequest.refreshToken, {
          secret: process.env.JWT_REFRESH_SECRET,
        });
      } catch (error) {
        this.logger.error(
          `Invalid refresh token signature`,
          { refreshTokenRequest },
          error.stack,
        );
        throw new UnauthorizedException(AuthError.INVALID_REFRESH_TOKEN);
      }

      // Decode the refresh token to get the JTI
      const decodedToken = this.tokenService.jwtService.decode(
        refreshTokenRequest.refreshToken,
      );
      if (
        !decodedToken ||
        typeof decodedToken !== 'object' ||
        !decodedToken.jti
      ) {
        throw new UnauthorizedException(AuthError.INVALID_REFRESH_TOKEN);
      }

      // Get the refresh token from the database using the JTI
      const customerRefreshToken =
        await this.tokenService.findRefreshTokenByJti(
          decodedToken.jti,
          queryRunner,
        );
      if (!customerRefreshToken) {
        throw new UnauthorizedException(AuthError.INVALID_REFRESH_TOKEN);
      }

      // Check if the token has expired
      const now = new Date();
      if (customerRefreshToken.expiresAt < now) {
        throw new UnauthorizedException(AuthError.REFRESH_TOKEN_EXPIRED);
      }

      // Get the customer from the database
      const customer = await this.authRepository.findCustomerById(
        customerRefreshToken.customer.id,
        queryRunner,
      );

      if (!customer) {
        throw new UnauthorizedException(AuthError.CUSTOMER_NOT_FOUND);
      }

      // Revoke all existing refresh tokens for this customer
      await this.tokenService.revokeAllCustomerRefreshTokens(
        customer.id,
        queryRunner,
      );

      // Generate new tokens
      const [accessToken, refreshToken] = await Promise.all([
        this.tokenService.generateAccessToken(customer),
        this.tokenService.generateRefreshToken(customer, queryRunner),
      ]);

      await queryRunner.commitTransaction();
      return new LoginResponse(accessToken, refreshToken, customer.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { refreshTokenRequest },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_REFRESH_TOKEN,
          { refreshTokenRequest },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_REFRESH_TOKEN,
        );
      }
    } finally {
      await queryRunner.release();
    }
  }
}
