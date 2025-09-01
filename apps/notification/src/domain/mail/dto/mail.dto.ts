import { MailType } from '@watch/common';

export type WelcomeContext = { givenName: string; year?: number };
export type ForgotContext = { email: string; resetLink: string; year?: number };
export type OTPContext = { otpCode: string; email: string };
export type MailContextByTemplate = {
  [MailType.WELCOME]: WelcomeContext;
  [MailType.FORGOT_PASSWORD]: ForgotContext;
  OTP: OTPContext;
};

export type Template = keyof MailContextByTemplate; // 'welcome' | 'forgotPassword'

export type MailOptions<T extends Template> = {
  to: string | string[];
  subject: string;
  template: MailType | 'send-otp';
  context: MailContextByTemplate[T];
  from?: string;
  attachments?: any[];
};
