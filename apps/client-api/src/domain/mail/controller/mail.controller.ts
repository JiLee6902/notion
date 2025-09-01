import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DtoResponse } from '@watch/common';
import { VerifyEmail, VerifyOtpRequestDto } from '../dto';
import { MailService } from '../service/mail.service';

@ApiTags('Mail')
@Controller('/api/public/v1/mail')
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify OTP' })
  async verifyOtp(@Body() dto: VerifyOtpRequestDto) {
    const result = await this.mailService.verifyOtp(dto);
    return DtoResponse.ok(result);
  }

  @Post('verify-email')
  @ApiOperation({ summary: 'Verify enail' })
  async verifyEmail(@Body() dto: VerifyEmail) {
    const result = await this.mailService.verifyEmail(dto);
    return DtoResponse.ok(result);
  }
}
