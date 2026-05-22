import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiHideProperty } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';
import { BusinessCategory } from '../../business-categories/entities/business-category.entity';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid', { name: 'cid' })
  cid!: string;

  @Column({ name: 'company_name', type: 'varchar', length: 150 })
  companyName!: string;

  @Column({ name: 'company_code', type: 'varchar', length: 100, unique: true })
  companyCode!: string;

  @Column({ name: 'company_email', type: 'varchar', length: 255, unique: true })
  companyEmail!: string;

  @Column({
    name: 'company_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  companyPhone!: string | null;

  @Column({
    name: 'whatsapp_number',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  whatsappNumber!: string | null;

  @ApiHideProperty()
  @Exclude()
  @Column({
    name: 'password_hash',
    type: 'varchar',
    length: 255,
    select: false,
  })
  passwordHash!: string;

  @Column({
    name: 'address_line_1',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  addressLine1!: string | null;

  @Column({
    name: 'address_line_2',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  addressLine2!: string | null;

  @Column({
    name: 'address_line_3',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  addressLine3!: string | null;

  @Column({ name: 'postal_code', type: 'varchar', length: 20, nullable: true })
  postalCode!: string | null;

  @Column({
    name: 'company_logo',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  companyLogo!: string | null;

  @Column({ name: 'country_id', type: 'int', nullable: true })
  countryId!: number | null;

  @ManyToOne(() => BusinessCategory, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({
    name: 'business_categories_id',
    referencedColumnName: 'categoryId',
  })
  businessCategory!: BusinessCategory;

  @ManyToOne(() => User, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'uid' })
  createdBy!: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
