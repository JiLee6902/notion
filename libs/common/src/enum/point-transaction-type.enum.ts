export enum PointTransactionType {
  EARN = 'EARN', // Points earned from purchases
  REDEEM = 'REDEEM', // Points redeemed for rewards
  EXPIRE = 'EXPIRE', // Points expired
  ADJUST = 'ADJUST', // Manual adjustment by admin
  REFUND = 'REFUND', // Points refunded from a canceled redemption
  BONUS = 'BONUS', // Bonus points from promotions
  REFERRAL = 'REFERRAL', // Points earned from referrals
  WELCOME = 'WELCOME', // Welcome points for new customers
  BIRTHDAY = 'BIRTHDAY', // Birthday bonus points
}
