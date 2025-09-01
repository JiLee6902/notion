import { CustomerRole } from '@watch/common';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import {
  Article,
  Author,
  BaseEntity,
  CustomerArticle,
  CustomerGlossary,
  CustomerPublicInfo,
  CustomerRepository,
  Order,
  Token,
} from '.';
import { CustomerStatus } from './enums/account-status.enum';

@Entity('customer')
@Index(['email', 'phone']) // Composite Index  email and phone
export class Customer extends BaseEntity {
  @Column({ name: 'family_name', length: 100, nullable: true })
  familyName: string;

  @Column({ name: 'given_name', length: 100, nullable: true })
  givenName: string;

  @Column({ name: 'username', unique: true, length: 100, nullable: true })
  @Index()
  username: string;

  @Column({ unique: true, length: 100 })
  @Index()
  email: string;

  @Column({ nullable: true, length: 256 })
  password: string;

  @Column({ name: 'phone', nullable: true, unique: true, length: 20 })
  @Index()
  phone: string;

  @Column({ name: 'birth_date', nullable: true, type: 'date' })
  @Index()
  birthDate: Date;

  @Column({ name: 'avatar_url', nullable: true, length: 100 })
  avatarUrl: string;

  @Column({ name: 'other_name', nullable: true, length: 100 })
  otherName: string;

  @Column({ name: 'bio', nullable: true, type: 'text' })
  bio: string;

  @Column({ name: 'last_visit_date', nullable: true })
  @Index()
  lastVisitDate: Date;

  @Column({
    name: 'delivery_address',
    type: 'json',
    nullable: true,
  })
  deliveryAddress: string[];

  @Column({ name: 'postal_code', nullable: true, length: 256 })
  postalCode: string;

  @Column({
    type: 'enum',
    enum: CustomerRole,
    default: CustomerRole.USER,
  })
  role: CustomerRole;

  @OneToMany(() => Token, (token) => token.customer, {
    cascade: ['soft-remove'],
  })
  tokens?: Token[] | null;

  @OneToMany(() => Order, (order) => order.customer, {})
  orders?: Order[] | null;

  @ManyToOne(() => Article, (article) => article.customers, {
    nullable: true,
  })
  @JoinColumn({ name: 'article_id' })
  article?: Article | null;

  @OneToMany(
    () => CustomerGlossary,
    (customerGlossary) => customerGlossary.customer,
  )
  customerGlossary?: CustomerGlossary[] | null;

  @OneToMany(
    () => CustomerRepository,
    (customerRepository) => customerRepository.customer,
  )
  customerRepositories?: CustomerRepository[] | null;

  @OneToMany(() => CustomerArticle, (ca) => ca.customer)
  customerArticles: CustomerArticle[] | null;

  @OneToOne(() => CustomerPublicInfo, (cpi) => cpi.customer)
  customerPublicInfo?: CustomerPublicInfo | null;

  @Column({
    name: 'search_vector',
    type: 'tsvector',
    nullable: true,
    select: false,
  })
  searchVector?: any;

  @OneToOne(() => Author, (author) => author.customer, {
    nullable: true,
  })
  author?: Author | null;

  @Column({
    type: 'enum',
    enum: CustomerStatus,
    default: CustomerStatus.ACTIVE,
  })
  status: CustomerStatus;

  @Column({
    name: 'scheduled_delete_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  scheduledDeleteAt?: Date;
}
