import { Injectable, Logger } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { BaseEmailTemplate } from '../templates/base-template';
import { AppLoggerService } from '@watch/logger';
import { EmailTemplate } from '@watch/common/enum/email-template.enum';
import { Language } from '@watch/common';
import { ForgotPasswordEmailTemplate } from '../templates/forgot-password.template';

@Injectable()
export class TemplateEngineService {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly i18n: I18nService,
  ) {
    this.logger.setContext(TemplateEngineService.name);
    this.logger.log(`${TemplateEngineService.name} initialized`);
  }

  async generateEmailContent(
    template: EmailTemplate,
    variables: Record<string, any>,
    language: Language,
  ): Promise<{ subject: string; html: string }> {
    try {
      const isKorean = language === Language.KO;

      const subject = await this.i18n.translate(`email.${template}.subject`, {
        lang: language,
        args: variables,
      });

      let htmlContent: string;
      switch (template) {
        case EmailTemplate.FORGOT_PASSWORD:
          htmlContent = await this.generateForgotPasswordTemplate(
            variables,
            language,
          );
          break;

        default:
          throw new Error(`Template ${template} not implemented`);
      }
      const html = BaseEmailTemplate.getHtmlTemplate(htmlContent, isKorean);
      return { subject, html };
    } catch (error) {
      this.logger.error(`Template generation failed for ${template}:`, error);
      throw error;
    }
  }

  private async generateForgotPasswordTemplate(
    variables: Record<string, any>,
    language: string,
  ): Promise<string> {
    const translations = await this.getForgotPasswordTranslations(
      variables,
      language,
    );
    return ForgotPasswordEmailTemplate.getBodyTemplate(translations, language);
  }

  private async getForgotPasswordTranslations(
    variables: Record<string, any>,
    language: string,
  ) {
    const [
      greeting,
      message,
      buttonText,
      buttonUrl,
      securityNote,
      ignoreText,
      footer,
      automated,
    ] = await Promise.all([
      this.i18n.translate('email.forgotPassword.greeting', {
        lang: language,
        args: variables,
      }),
      this.i18n.translate('email.forgotPassword.message', {
        lang: language,
        args: variables,
      }),
      this.i18n.translate('email.forgotPassword.buttonText', {
        lang: language,
        args: variables,
      }),
      this.i18n.translate('email.forgotPassword.buttonUrl', {
        lang: language,
        args: variables,
      }),
      this.i18n.translate('email.forgotPassword.securityNote', {
        lang: language,
        args: variables,
      }),
      this.i18n.translate('email.forgotPassword.ignoreText', {
        lang: language,
        args: variables,
      }),
      this.i18n.translate('email.forgotPassword.footer', {
        lang: language,
        args: variables,
      }),
      this.i18n.translate('email.forgotPassword.automated', {
        lang: language,
        args: variables,
      }),
    ]);
    return {
      greeting: greeting as string,
      message: message as string,
      buttonText: buttonText as string,
      buttonUrl: buttonUrl as string,
      securityNote: securityNote as string,
      ignoreText: ignoreText as string,
      footer: footer as string,
      automated: automated as string,
    };
  }
}
