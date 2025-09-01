import {
  Column,
  CreateDateColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';

/**
 * Base entity class that provides common fields for all entities
 *
 * This abstract class includes:
 * - id: Primary key
 * - active: Whether the record is active
 * - createdAt: Creation timestamp
 * - updatedAt: Last update timestamp
 * - createdBy: ID of the user who created the record
 * - updatedBy: ID of the user who last updated the record
 */
export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'active',
    default: true,
  })
  active: boolean;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
  })
  @Index()
  createdAt: Date;

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp with time zone',
    default: () => 'CURRENT_TIMESTAMP',
    onUpdate: 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;

  @Column({
    name: 'created_by',
    nullable: true,
    default: 'SYSTEM',
  })
  createdBy: string;

  @Column({
    name: 'updated_by',
    nullable: true,
    default: 'SYSTEM',
  })
  updatedBy: string;

  @DeleteDateColumn({
    name: 'deleted_at',
    type: 'timestamp with time zone',
    nullable: true,
  })
  deletedAt?: Date | null;
}
