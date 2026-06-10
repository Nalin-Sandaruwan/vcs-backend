import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CompanyAdmin } from '../../company_admin/entities/company_admin.entity';
import { MarketplaceSubCategory } from './marketplace-sub-category.entity';

@Entity('marketplace_main_categories')
export class MarketplaceMainCategory {
  @ApiProperty({ example: 'MC001', description: 'Main marketplace category code' })
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 10 })
  id!: string;

  @ApiProperty({ example: 'Electronics', maxLength: 150 })
  @Column({ name: 'category_name', type: 'varchar', length: 150 })
  categoryName!: string;

  @ApiProperty({ example: 'Main marketplace sector', nullable: true })
  @Column({
    name: 'category_description',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  categoryDescription!: string | null;

  @ManyToOne(() => CompanyAdmin, (admin) => admin.marketplaceMainCategories, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdBy!: CompanyAdmin;

  @OneToMany(() => MarketplaceSubCategory, (sub) => sub.mainCategory)
  subCategories!: MarketplaceSubCategory[];
}
