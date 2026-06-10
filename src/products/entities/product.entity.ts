import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CompanyAdmin } from '../../company_admin/entities/company_admin.entity';
import { Company } from '../../company/entities/company.entity';
import { ProductMainCategory } from '../../product-categories/entities/product-main-category.entity';
import { ProductSubCategory } from '../../product-categories/entities/product-sub-category.entity';
import { MarketplaceMainCategory } from '../../marketplace-categories/entities/marketplace-main-category.entity';
import { MarketplaceSubCategory } from '../../marketplace-categories/entities/marketplace-sub-category.entity';
import type { ProductAttributes } from './product-attributes.types';

@Entity('products')
export class Product {
  @ApiProperty({ example: 'PRD0001', description: 'Unique product number' })
  @PrimaryColumn({ name: 'product_number', type: 'varchar', length: 12 })
  productNumber!: string;

  @ApiProperty({ example: 'Classic Cotton T-Shirt', maxLength: 200 })
  @Column({ name: 'name', type: 'varchar', length: 200 })
  name!: string;

  @ApiProperty({ example: 'Soft breathable cotton tee', nullable: true })
  @Column({ name: 'description', type: 'text', nullable: true })
  description!: string | null;

  @ApiProperty({ example: 'MPC0001', nullable: true })
  @ManyToOne(() => ProductMainCategory, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'product_main_category_id', referencedColumnName: 'id' })
  productMainCategory!: ProductMainCategory | null;

  @ApiProperty({ example: 'SPC0001', nullable: true })
  @ManyToOne(() => ProductSubCategory, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'product_sub_category_id', referencedColumnName: 'id' })
  productSubCategory!: ProductSubCategory | null;

  @ApiProperty({ example: 'MC001', nullable: true })
  @ManyToOne(() => MarketplaceMainCategory, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'marketplace_main_category_id',
    referencedColumnName: 'id',
  })
  marketplaceMainCategory!: MarketplaceMainCategory | null;

  @ApiProperty({ example: 'MSC001', nullable: true })
  @ManyToOne(() => MarketplaceSubCategory, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'marketplace_sub_category_id',
    referencedColumnName: 'id',
  })
  marketplaceSubCategory!: MarketplaceSubCategory | null;

  @ApiProperty({
    description:
      'Manage Attributes: colours, sizes (singleSizes + sizeRanges), materials, fits',
  })
  @Column({
    name: 'attributes',
    type: 'json',
    nullable: false,
  })
  attributes!: ProductAttributes;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @ManyToOne(() => CompanyAdmin, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdBy!: CompanyAdmin;

  @ManyToOne(() => Company, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'company_code', referencedColumnName: 'companyCode' })
  company!: Company | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
