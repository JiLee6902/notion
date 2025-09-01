import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { BaseEntity } from './base.entity';
import { Customer } from './customer.entity';
import { ActionToken } from '@watch/common/enum/token.enum';

@Entity('token')
export class Token extends BaseEntity {
  @Column({ nullable: true })
  token?: string;

  @Column({
    name: 'expired_in',
    type: 'timestamp with time zone',
    nullable: true,
  })
  expiredIn?: Date;

  @Column({
    type: 'enum',
    enum: ActionToken,
    default: ActionToken.PASSWORD_RESET,
  })
  action?: ActionToken;

  @ManyToOne(() => Customer, (customer) => customer.tokens, { nullable: true })
  @JoinColumn({ name: 'customer_id' })
  customer?: Customer | null;
}
