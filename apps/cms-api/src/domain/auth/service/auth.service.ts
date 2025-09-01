import { Injectable } from '@nestjs/common';
import { TokenService } from './token.service';
import * as bcrypt from 'bcrypt';
import { DataSource, QueryRunner } from 'typeorm';
import { AuthRepository } from '../repository';
import {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RegisterRequest,
  RegisterResponse,
} from '../dto';
import {
  AuthError, BadRequestException,
  ErrorHandlerService,
  InternalServerErrorException,
  UnauthorizedException,
} from '@watch/error';
import { Admin } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { RedisService } from '@watch/redis';

@Injectable()
export class AuthService {
  constructor (
    private authRepository: AuthRepository,
    private readonly tokenService: TokenService,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly redisService: RedisService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AuthService.name);
    this.logger.log('Auth Service initialized');
  }

  async login (loginRequest: LoginRequest): Promise<LoginResponse> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`Attempting login for admin: ${loginRequest.email}`);
      const { email, password } = loginRequest;

      const admin = await this.validateAdmin(
        email,
        password,
        queryRunner,
      );

      await this.tokenService.revokeAllAdminRefreshTokens(
        admin.id,
        queryRunner,
      );

      const [accessToken, refreshToken] = await Promise.all([
        this.tokenService.generateAccessToken(admin),
        this.tokenService.generateRefreshToken(admin, queryRunner),
      ]);

      await queryRunner.commitTransaction();

      return new LoginResponse(accessToken, refreshToken, admin.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_LOGIN,
        error,
        { email: loginRequest.email },
      );
    } finally {
      await queryRunner.release();
    }
  }

  async validateAdmin (
    email: string,
    password: string,
    queryRunner: QueryRunner,
  ): Promise<Admin> {
    try {
      this.logger.log(`Validating admin credentials for: ${email}`);

      const admin = await this.authRepository.findAdminByEmail(
        email,
        queryRunner,
      );
      if (!admin) {
        throw new BadRequestException(AuthError.EMAIL_NOT_EXIST);
      }

      const isValidPassword = await bcrypt.compare(password, admin.password);
      if (!isValidPassword) {
        throw new BadRequestException(AuthError.INVALID_EMAIL_OR_PASSWORD);
      }

      this.logger.log(`Admin validated successfully: ${admin.id}`);
      return admin;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_VALIDATE_EMPLOYEE,
        error,
        { email },
      );
    }
  }

  /**
   * Register a new admin with the given email and password
   * @param registerRequest The request body containing the email and password
   * @returns A response containing the newly registered admin's email
   * @throws UnauthorizedException if the email already exists
   * @throws InternalServerErrorException if any other error occurs
   */
  async register (registerRequest: RegisterRequest): Promise<RegisterResponse> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`Attempting register for admin`, {
        email: registerRequest.email,
      });
      const { email, password } = registerRequest;

      const isPasswordMatching =
        registerRequest.password === registerRequest.confirmPassword;
      if (!isPasswordMatching) {
        throw new BadRequestException(AuthError.CONFIRM_PASSWORD_NOT_MATCH);
      }

      const admin = await this.authRepository.findAdminByEmail(
        email,
        queryRunner,
      );

      if (admin) {
        throw new BadRequestException(AuthError.EMAIL_ALREADY_EXIST);
      }

      await this.authRepository.createAdmin(
        await registerRequest.toPartial(),
        queryRunner,
      );

      await queryRunner.commitTransaction();

      return new RegisterResponse(email);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_REGISTER,
        error,
        { email: registerRequest.email },
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Log out the admin by revoking all refresh tokens and blacklisting the access token
   * @param adminId The ID of the admin
   * @param accessToken The access token to be blacklisted
   */
  async logout (adminId: string, accessToken: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`Attempting logout for admin`, { adminId });

      await this.tokenService.revokeAllAdminRefreshTokens(adminId, queryRunner);

      await this.addTokenToBlackList(adminId, accessToken);

      await queryRunner.commitTransaction();
      this.logger.log(`Logout successful for admin`, { adminId });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_LOGOUT,
        error,
        { adminId },
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Add the access token to the blacklist
   * @param adminId The ID of the admin
   * @param accessToken The access token to be blacklisted
   */
  private async addTokenToBlackList (adminId: string, accessToken: string) {
    this.logger.log(`Adding access token to blacklist for admin`, { adminId });
    const expiresIn = parseInt(
      process.env.JWT_ACCESS_EXPIRATION_MILLISECONDS || '3600000', 10) / 1000;
    await this.redisService.addAdminTokenToBlacklist(adminId, accessToken,
      expiresIn);
  }

  async refresh (refreshTokenRequest: RefreshTokenRequest): Promise<LoginResponse> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.log(`Attempting refresh for admin`,
        { refreshTokenRequest });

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
        refreshTokenRequest.refreshToken);
      if (!decodedToken || typeof decodedToken !== 'object' ||
        !decodedToken.jti) {
        throw new UnauthorizedException(AuthError.INVALID_REFRESH_TOKEN);
      }

      // Get the refresh token from the database using the JTI
      const adminRefreshToken = await this.tokenService.findRefreshTokenByJti(
        decodedToken.jti, queryRunner);
      if (!adminRefreshToken) {
        throw new UnauthorizedException(AuthError.INVALID_REFRESH_TOKEN);
      }

      // Check if the token has expired
      const now = new Date();
      if (adminRefreshToken.expiresAt < now) {
        throw new UnauthorizedException(AuthError.REFRESH_TOKEN_EXPIRED);
      }

      // Get the admin from the database
      const admin = await this.authRepository.findAdminById(
        adminRefreshToken.admin.id, queryRunner);

      if (!admin) {
        throw new UnauthorizedException(AuthError.CUSTOMER_NOT_FOUND);
      }

      // Revoke all existing refresh tokens for this admin
      await this.tokenService.revokeAllAdminRefreshTokens(
        admin.id,
        queryRunner,
      );

      // Generate new tokens
      const [accessToken, refreshToken] = await Promise.all([
        this.tokenService.generateAccessToken(admin),
        this.tokenService.generateRefreshToken(admin, queryRunner),
      ]);

      await queryRunner.commitTransaction();
      return new LoginResponse(accessToken, refreshToken, admin.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_REFRESH_TOKEN,
        error,
        { refreshTokenRequest },
      );
    } finally {
      await queryRunner.release();
    }
  }
}
