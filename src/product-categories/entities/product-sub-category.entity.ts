import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { CompanyAdmin } from '../../company_admin/entities/company_admin.entity';
import { ProductMainCategory } from './product-main-category.entity';

@Entity('product_sub_categories')
export class ProductSubCategory {
  @ApiProperty({ example: 'SPC0001', description: 'Sub product category code' })
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 12 })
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

  @ApiProperty({ example: 'MPC0001', description: 'Parent main category id' })
  @ManyToOne(() => ProductMainCategory, (main) => main.subCategories, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'main_category_id', referencedColumnName: 'id' })
  mainCategory!: ProductMainCategory;

  @ManyToOne(() => CompanyAdmin, (admin) => admin.productSubCategories, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdBy!: CompanyAdmin;
}
