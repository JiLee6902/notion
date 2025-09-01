import { ApiProperty } from '@nestjs/swagger';
import { MailType } from '@watch/common';
import { IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';

export class SendOtpRequestDto {
  @ApiProperty({
    description: 'Email of the recipient',
    example: 'test@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Type of the mail',
    enum: MailType,
    example: MailType.VERIFY_REGISTER_ACCOUNT,
  })
  @IsEnum(MailType)
  @IsNotEmpty()
  typeMail: MailType;
}

export class VerifyOtpRequestDto {
  @ApiProperty({
    description: 'Email of the recipient',
    example: 'test@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'OTP code to verify',
    example: '123456',
  })
  @IsString()
  @IsNotEmpty()
  otpCode: string;

  @ApiProperty({
    description: 'Type of the mail',
    enum: MailType,
    example: MailType.VERIFY_REGISTER_ACCOUNT,
  })
  @IsEnum(MailType)
  @IsNotEmpty()
  typeMail: MailType;
}

export class VerifyEmail {
  @ApiProperty({
    description: 'Email of the recipient',
    example: 'test@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Type of the mail',
    enum: MailType,
    example: MailType.VERIFY_REGISTER_ACCOUNT,
  })
  @IsEnum(MailType)
  @IsNotEmpty()
  typeMail: MailType;
}

export class VerifyResponse {
  verifyStatus: boolean;
  metadata: any;
}

export class MailMapper {
  static toSendMailResponse(startTime: Date, timeExpiration: number) {
    return {
      startTime,
      expireTime: new Date(startTime.getTime() + timeExpiration * 1000),
      otpExpiration: timeExpiration,
    };
  }
  static toVerifyResponse(verifyStatus: boolean, metadata: any) {
    return {
      verifyStatus,
      metadata,
    };
  }
}
