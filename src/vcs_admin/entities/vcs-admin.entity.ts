import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { BusinessCategory } from '../../business-categories/entities/business-category.entity';
import { Company } from '../../company/entities/company.entity';

export enum UserRole {
  VCS_ADMIN = 'VCS_Admin',
}

@Entity('vcs_admins')
export class VcsAdmin {
  @ApiProperty({ example: 1, description: 'VCS admin primary key' })
  @PrimaryGeneratedColumn()
  id!: string;

  @Column({ name: 'first_name', type: 'varchar', length: 100, nullable: true })
  firstName!: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100, nullable: true })
  lastName!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ name: 'email_verification', type: 'boolean', default: false })
  emailVerification!: boolean;

  @ApiHideProperty()
  @Exclude()
  @Column({
    name: 'email_verification_token_hash',
    type: 'varchar',
    length: 255,
    nullable: true,
    select: false,
  })
  emailVerificationTokenHash!: string | null;

  @Column({
    name: 'email_verification_expires',
    type: 'timestamp',
    nullable: true,
  })
  emailVerificationExpires!: Date | null;

  @Column({ name: 'phone_number', type: 'varchar', length: 20, nullable: true })
  phoneNumber!: string;

  @ApiHideProperty()
  @Exclude()
  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 255,
    select: false,
  })
  passwordHash!: string;

  @ApiHideProperty()
  @Exclude()
  @Column({
    name: 'refresh_token_hash',
    type: 'varchar',
    length: 255,
    nullable: true,
    select: false,
  })
  refreshTokenHash!: string | null;

  @ApiHideProperty()
  @Exclude()
  @Column({
    name: 'password_reset_token_hash',
    type: 'varchar',
    length: 255,
    nullable: true,
    select: false,
  })
  passwordResetTokenHash!: string | null;

  @Column({
    name: 'password_reset_expires',
    type: 'timestamp',
    nullable: true,
  })
  passwordResetExpires!: Date | null;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.VCS_ADMIN,
  })
  role!: UserRole;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @Column({ name: 'logged_at', type: 'timestamp', nullable: true })
  loggedAt!: Date;

  @OneToMany(
    () => BusinessCategory,
    (businessCategory) => businessCategory.createdBy,
  )
  businessCategories!: BusinessCategory[];

  @OneToMany(() => Company, (company) => company.createdBy)
  companies!: Company[];
}
