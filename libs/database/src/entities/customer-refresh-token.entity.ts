import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity, Customer } from './';

@Entity('customer_refresh_token')
@Index(['jti', 'expiresAt'])
export class CustomerRefreshToken extends BaseEntity {
  @Column()
  @Index()
  jti: string;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ name: 'expires_at' })
  @Index()
  expiresAt: Date;
}
