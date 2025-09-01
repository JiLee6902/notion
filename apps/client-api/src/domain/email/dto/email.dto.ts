import { Language } from '@watch/common';
import { EmailTemplate } from '@watch/common/enum/email-template.enum';
import { IsEmail, IsEnum, IsObject, IsOptional } from 'class-validator';

export class SendEmailDto {
  @IsEmail()
  readonly to: string;

  @IsEnum(EmailTemplate, { message: 'Template for mail' })
  readonly template: EmailTemplate;

  @IsEnum(Language)
  language: Language = Language.EN;

  @IsObject()
  @IsOptional()
  variables: Record<string, any>;
}
