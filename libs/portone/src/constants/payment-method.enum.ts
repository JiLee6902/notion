export enum PaymentMethod {
  CARD = 'card',
  KAKAOPAY = 'kakaopay',
  TOSS_PAY = 'tosspay',
  PAYPAL = 'paypal',
}

export interface PaymentMethodConfig {
  pg: string;
  pay_method: PaymentMethod;
  labelKey: string;
}

export const PAYMENT_METHODS_CONFIG: PaymentMethodConfig[] = [
  {
    pg: 'welcome.welcometst',
    pay_method: PaymentMethod.CARD,
    labelKey: 'payment.methods.card',
  },
  {
    pg: 'welcome.welcometst',
    pay_method: PaymentMethod.KAKAOPAY,
    labelKey: 'payment.methods.kakaopay',
  },
  {
    pg: 'welcome.welcometst',
    pay_method: PaymentMethod.TOSS_PAY,
    labelKey: 'payment.methods.tosspay',
  },
  {
    pg: 'welcome.welcometst',
    pay_method: PaymentMethod.PAYPAL,
    labelKey: 'payment.methods.paypal',
  },
];
