import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { VcsAdmin } from '../../vcs_admin/entities/vcs-admin.entity';
import { BusinessCategory } from '../../business-categories/entities/business-category.entity';
import { CompanyAdmin } from '../../company_admin/entities/company_admin.entity';

@Entity('companies')
export class Company {
  @ApiProperty({ example: 1, description: 'Company primary key' })
  @PrimaryGeneratedColumn()
  id!: string;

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
    referencedColumnName: 'id',
  })
  businessCategory!: BusinessCategory;

  @ManyToOne(() => VcsAdmin, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdBy!: VcsAdmin;

  @ManyToOne(() => VcsAdmin, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'updated_by', referencedColumnName: 'id' })
  updatedBy!: VcsAdmin | null;

  @OneToMany(() => CompanyAdmin, (admin) => admin.company)
  admins!: CompanyAdmin[];

  @CreateDateColumn({ name: 'created_at' })

  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
