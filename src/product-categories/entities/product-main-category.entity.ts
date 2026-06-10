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
import { ProductSubCategory } from './product-sub-category.entity';

@Entity('product_main_categories')
export class ProductMainCategory {
  @ApiProperty({ example: 'MPC0001', description: 'Main product category code' })
  @PrimaryColumn({ name: 'id', type: 'varchar', length: 12 })
  id!: string;

  @ApiProperty({ example: 'Electronics', maxLength: 150 })
  @Column({ name: 'category_name', type: 'varchar', length: 150 })
  categoryName!: string;

  @ApiProperty({ example: 'Main product sector', nullable: true })
  @Column({
    name: 'category_description',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  categoryDescription!: string | null;

  @ManyToOne(() => CompanyAdmin, (admin) => admin.productMainCategories, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'created_by', referencedColumnName: 'id' })
  createdBy!: CompanyAdmin;

  @OneToMany(() => ProductSubCategory, (sub) => sub.mainCategory)
  subCategories!: ProductSubCategory[];
}
