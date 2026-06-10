import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CompanyAdmin } from '../../company_admin/entities/company_admin.entity';
import { MarketplaceMainCategory } from './marketplace-main-category.entity';

@Entity('marketplace_sub_categories')
export class MarketplaceSubCategory {
  @ApiProperty({ example: 'MSC001', description: 'Sub marketplace category code' })
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 10 })
  id!: string;

  @ApiProperty({ example: 'Mobile Phones', maxLength: 150 })
  @Column({ name: 'category_name', type: 'varchar', length: 150 })
  categoryName!: string;

  @ApiProperty({ example: 'Handsets and accessories', nullable: true })
  @Column({
    name: 'category_description',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  categoryDescription!: string | null;

  @ApiProperty({ example: 'MC001', description: 'Parent main category id' })
  @ManyToOne(() => MarketplaceMainCategory, (main) => main.subCategories, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'main_category_id', referencedColumnName: 'id' })
  mainCategory!: MarketplaceMainCategory;

  @ManyToOne(() => CompanyAdmin, (admin) => admin.marketplaceSubCategories, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdBy!: CompanyAdmin;
}
