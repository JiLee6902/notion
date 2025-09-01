import { Body, Controller, HttpException, Post, Req } from '@nestjs/common';
import { AuthService } from '../service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RegisterRequest,
  RegisterResponse,
} from '../dto';
import { DtoResponse } from '@watch/common';
import { AuthError, InternalServerErrorException } from '@watch/error';
import { AppLoggerService } from '@watch/logger';

@ApiTags('Authentication - Public')
@Controller('/api/public/v1/auth')
export class AuthPublicController {
  constructor(
    private readonly authService: AuthService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(AuthPublicController.name);
    logger.log(`${AuthPublicController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Customer login',
    description: 'Login with email and password to get JWT token',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful, returns JWT token',
    type: LoginResponse,
  })
  @Post('login')
  async login(
    @Body() loginRequest: LoginRequest,
  ): Promise<DtoResponse<LoginResponse>> {
    this.logger.log('Login attempt for customer', { loginRequest });
    try {
      const loginResponse = await this.authService.login(loginRequest);
      this.logger.log(`Login successful for customer`, {
        username: loginRequest.username,
      });
      return DtoResponse.ok<LoginResponse>(loginResponse);
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { username: loginRequest.username },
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
    }
  }

  @ApiOperation({
    summary: 'Customer Registration',
    description: 'Register a new customer',
  })
  @ApiResponse({
    status: 200,
    description: 'Registration successful',
    type: RegisterResponse,
  })
  @Post('register')
  async register(
    @Body() registerRequest: RegisterRequest,
  ): Promise<DtoResponse<RegisterResponse>> {
    this.logger.log('Registration attempt for customer', { registerRequest });
    try {
      const registerResponse: RegisterResponse =
        await this.authService.register(registerRequest);
      this.logger.log(`Registration successful for customer`, {
        email: registerRequest.email,
      });
      return DtoResponse.ok<RegisterResponse>(registerResponse);
    } catch (error) {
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
    }
  }

  @ApiOperation({
    summary: 'Customer refresh token',
    description: 'Refresh token to get new JWT token',
  })
  @ApiResponse({
    status: 200,
    description: 'Refresh successful, returns JWT token',
    type: LoginResponse,
  })
  @Post('refresh')
  async refresh(
    @Body() refreshTokenRequest: RefreshTokenRequest,
  ): Promise<DtoResponse<LoginResponse>> {
    try {
      this.logger.log('Refresh attempt for customer', { refreshTokenRequest });
      const registerResponse: LoginResponse =
        await this.authService.refresh(refreshTokenRequest);
      this.logger.log('Refresh successful for customer', {
        refreshTokenRequest,
      });
      return DtoResponse.ok<LoginResponse>(registerResponse);
    } catch (error) {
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
    }
  }
}
