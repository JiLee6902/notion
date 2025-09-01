import { Body, Controller, HttpException, Post } from '@nestjs/common';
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
import { AuthError, ErrorHandlerService, InternalServerErrorException } from '@watch/error';
import { AppLoggerService } from '@watch/logger';

@ApiTags('Authentication - Public')
@Controller('/api/public/v1/auth')
export class AuthPublicController {
  constructor (
    private readonly authService: AuthService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AuthPublicController.name);
    this.errorHandlerService.setContext(AuthPublicController.name);
    logger.log(`${AuthPublicController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Admin login',
    description: 'Login with email and password to get JWT token',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful, returns JWT token',
    type: LoginResponse,
  })
  @Post('login')
  async login (
    @Body() loginRequest: LoginRequest,
  ): Promise<DtoResponse<LoginResponse>> {
    this.logger.log('Login attempt for admin', { loginRequest });
    try {
      const loginResponse = await this.authService.login(loginRequest);
      this.logger.log(`Login successful for admin`, {
        email: loginRequest.email,
      });
      return DtoResponse.ok<LoginResponse>(loginResponse);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_LOGIN,
        error,
        { email: loginRequest.email }
      );
    }
  }

  @ApiOperation({
    summary: 'Admin Registration',
    description: 'Register a new admin',
  })
  @ApiResponse({
    status: 200,
    description: 'Registration successful',
    type: RegisterResponse,
  })
  @Post('register')
  async register (
    @Body() registerRequest: RegisterRequest,
  ): Promise<DtoResponse<RegisterResponse>> {
    this.logger.log('Registration attempt for admin', { registerRequest });
    try {
      const registerResponse: RegisterResponse =
        await this.authService.register(registerRequest);
      this.logger.log(`Registration successful for admin`, {
        email: registerRequest.email,
      });
      return DtoResponse.ok<RegisterResponse>(registerResponse);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_REGISTER,
        error,
        { email: registerRequest.email }
      );
    }
  }

  @ApiOperation({
    summary: 'Admin refresh token',
    description: 'Refresh token to get new JWT token',
  })
  @ApiResponse({
    status: 200,
    description: 'Refresh successful, returns JWT token',
    type: LoginResponse,
  })
  @Post('refresh')
  async refresh (@Body() refreshTokenRequest: RefreshTokenRequest): Promise<DtoResponse<LoginResponse>> {
    try {
      this.logger.log('Refresh attempt for admin', { refreshTokenRequest });
      const registerResponse: LoginResponse = await this.authService.refresh(
        refreshTokenRequest,
      );
      this.logger.log('Refresh successful for admin', { refreshTokenRequest });
      return DtoResponse.ok<LoginResponse>(registerResponse);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_REFRESH_TOKEN,
        error,
        { refreshTokenRequest }
      );
    }
  }
}
