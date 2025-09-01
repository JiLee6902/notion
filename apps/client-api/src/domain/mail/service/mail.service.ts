import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailType } from '@watch/common';
import { BadRequestException, ErrorHandlerService } from '@watch/error';
import { MailError } from '@watch/error/message/mail-error.message';
import { KafkaProducerService, KafkaTopic } from '@watch/kafka-core';
import { AppLoggerService } from '@watch/logger';
import { RedisService } from '@watch/redis';
import * as uuid from 'uuid';
import {
  MailMapper,
  SendOtpRequestDto,
  VerifyEmail,
  VerifyOtpRequestDto,
} from '../dto/mail.dto';
import { CustomerRepository } from '../repository/customer.repository';
const DEFAULT_OTP_EXPIRATION_SECONDS = 300;
const DEFAULT_MAX_LIMIT_RESEND_PER_TIME = 3;
const DEFAULT_MAX_LIMIT_RESEND_EXPIRE = 60;
const DEFAULT_MAX_SEND_OTP_PER_DAY = 5;
const DEFAULT_MAX_LIMIT_RESEND_PER_TIME_EXPIRE = 15 * 60;

@Injectable()
export class MailService {
  private readonly otpExpiration: number;
  private readonly maxLimitResendPerTime: number;
  private readonly maxLimitResendExpire: number;
  private readonly maxSendOtpPerDay: number;
  private readonly maxLimitResendPerTimeExpire: number;

  constructor(
    private readonly redisService: RedisService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly configService: ConfigService,
    private readonly kafkaProducer: KafkaProducerService,
    private readonly customerRepository: CustomerRepository,
  ) {
    this.logger.setContext(MailService.name);
    this.otpExpiration = this.configService.get<number>(
      'OTP_EXPIRATION_SECONDS',
      DEFAULT_OTP_EXPIRATION_SECONDS,
    );
    this.maxLimitResendPerTime = this.configService.get<number>(
      'MAX_LIMIT_RESEND',
      DEFAULT_MAX_LIMIT_RESEND_PER_TIME,
    );
    this.maxLimitResendExpire = this.configService.get<number>(
      'MAX_LIMIT_RESEND_EXPIRE',
      DEFAULT_MAX_LIMIT_RESEND_EXPIRE,
    );
    this.maxSendOtpPerDay = this.configService.get<number>(
      'MAX_SEND_OTP_PER_DAY',
      DEFAULT_MAX_SEND_OTP_PER_DAY,
    );
    this.maxLimitResendPerTimeExpire = this.configService.get<number>(
      'MAX_LIMIT_RESEND_PER_TIME_EXPIRE',
      DEFAULT_MAX_LIMIT_RESEND_PER_TIME_EXPIRE,
    );
  }

  async sendOtp(dto: SendOtpRequestDto): Promise<{
    startTime: Date;
    expireTime: Date;
    otpExpiration: number;
  }> {
    const { email, typeMail } = dto;
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const redisKey = `otp:${typeMail}:${email}`;
    const startTime = new Date();

    try {
      await this.checkLimitResendOTPPerDay(email);
      await this.checkLimitResendOTPPerTime(email);
      await this.ensureCooldown(redisKey);
      await this.redisService.set(redisKey, otp, 'EX', this.otpExpiration);

      const notificationPayload = {
        email,
        type: typeMail,
        context: {
          otpCode: otp,
        },
      };

      this.kafkaProducer.emit(
        KafkaTopic.NOTIFICATION_CREATED,
        notificationPayload,
      );
      await Promise.all([
        this.increaseLimitResendOTP(dto.email),
        this.increaseLimitResendOTPPerDay(dto.email),
      ]);
      this.logger.log(`OTP event sent to Kafka for ${email} (${typeMail})`);

      return MailMapper.toSendMailResponse(startTime, this.otpExpiration);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        MailError.ERROR_WHILE_SENDING_OTP,
        error,
      );
    }
  }

  async verifyEmail(dto: VerifyEmail) {
    try {
      const { email, typeMail } = dto;
      const foundCustomer =
        await this.customerRepository.findCustomerByEmail(email);
      const isExist = !!foundCustomer;
      this.logger.log(`Customer ${isExist ? 'found' : 'not found'}: ${email}`, {
        foundCustomer,
      });
      switch (typeMail) {
        case MailType.VERIFY_REGISTER_ACCOUNT:
          // Check if user exists
          if (isExist) {
            throw new BadRequestException(MailError.CUSTOMER_ALREADY_EXISTS);
          }
          break;
        default:
          if (!isExist) {
            throw new BadRequestException(MailError.CUSTOMER_NOT_FOUND);
          }
          break;
      }

      return await this.sendOtp({ email, typeMail });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        MailError.ERROR_WHILE_VERIFYING_OTP,
        error,
      );
    }
  }

  async verifyOtp(dto: VerifyOtpRequestDto) {
    try {
      const { email, otpCode, typeMail } = dto;
      const redisKey = `otp:${typeMail}:${email}`;

      const otp = await this.redisService.get(redisKey);

      if (!otp) {
        throw new BadRequestException(MailError.OTP_EXPIRED_OR_INVALID);
      }

      if (otp !== otpCode) {
        throw new BadRequestException(MailError.OTP_INCORRECT);
      }

      await this.redisService.del(redisKey);
      let metadata: Record<string, any> | undefined;
      switch (typeMail) {
        case MailType.FORGOT_USERNAME: {
          const customer =
            await this.customerRepository.findCustomerByEmail(email);
          if (!customer) {
            throw new BadRequestException(MailError.CUSTOMER_NOT_FOUND);
          }
          metadata = { username: customer.username };
          break;
        }

        case MailType.VERIFY_REGISTER_ACCOUNT:
        case MailType.VERIFY_RESET_PASSWORD: {
          const sessionId = uuid.v4();
          await this.redisService.set(
            `session-${typeMail}:${email}`,
            sessionId,
            'EX',
            15 * 60,
          );
          metadata = { sessionId };
          break;
        }
      }

      const payloadResonse = MailMapper.toVerifyResponse(true, metadata);
      return payloadResonse;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        MailError.ERROR_WHILE_VERIFYING_OTP,
        error,
      );
    }
  }

  private async checkLimitResendOTPPerDay(email: string) {
    const redisKey = `limit_resend_per_day:${email}`;

    const value = await this.redisService.get(redisKey);

    if (value) {
      const count = parseInt(value);
      if (count >= this.maxSendOtpPerDay) {
        throw new BadRequestException(MailError.LIMIT_SEND_OTP_PER_DAY);
      }
    }
  }

  private async checkLimitResendOTPPerTime(email: string) {
    const redisKey = `limit_resend_per_time:${email}`;

    const value = await this.redisService.get(redisKey);

    if (value) {
      const count = parseInt(value);
      if (count >= this.maxLimitResendPerTime) {
        throw new BadRequestException(MailError.LIMIT_SEND_OTP_PER_TIME);
      }
    }
  }

  private async increaseLimitResendOTP(email: string) {
    const redisKey = `limit_resend_per_time:${email}`;
    await this.redisService.incrWithExpire(
      redisKey,
      this.maxLimitResendPerTimeExpire,
    );
  }

  private async increaseLimitResendOTPPerDay(email: string) {
    const redisKey = `limit_resend_per_day:${email}`;
    await this.redisService.incrWithExpire(redisKey, 24 * 60 * 60);
  }

  private async ensureCooldown(redisKey: string) {
    const value = await this.redisService.exists(redisKey);
    if (value >= 1) {
      const ttl = await this.redisService.getTTL(redisKey);
      this.logger.log('ttl', { ttl });
      if (this.otpExpiration - ttl < this.maxLimitResendExpire) {
        throw new BadRequestException(
          MailError.LIMIT_OTP_RESEND_COOLDOWN_SECONDS,
        );
      }
    }
  }
}
