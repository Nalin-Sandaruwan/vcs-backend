import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductAttributesDto } from './product-attributes.dto';

export class ProductCategoryRefDto {
  @ApiProperty({ example: 'MPC0001' })
  id!: string;

  @ApiProperty({ example: 'Apparel' })
  categoryName!: string;
}

export class ProductResponseDto {
  @ApiProperty({
    example: 'PRD0001',
    description: 'Auto-generated product number (primary key)',
  })
  productNumber!: string;

  @ApiProperty({
    example: 'PRD0001',
    description: 'Alias of productNumber for API consumers',
  })
  id!: string;

  @ApiProperty({ example: 'Classic Cotton T-Shirt' })
  name!: string;

  @ApiPropertyOptional({
    example: 'Soft breathable cotton tee',
    nullable: true,
  })
  description?: string | null;

  @ApiPropertyOptional({
    type: ProductCategoryRefDto,
    nullable: true,
    description: 'Linked product main category (MPC), null when not set',
  })
  productMainCategory?: ProductCategoryRefDto | null;

  @ApiPropertyOptional({
    type: ProductCategoryRefDto,
    nullable: true,
    description: 'Linked product sub category (SPC), null when not set',
  })
  productSubCategory?: ProductCategoryRefDto | null;

  @ApiPropertyOptional({
    type: ProductCategoryRefDto,
    nullable: true,
    description: 'Linked marketplace main category (MC), null when not set',
  })
  marketplaceMainCategory?: ProductCategoryRefDto | null;

  @ApiPropertyOptional({
    type: ProductCategoryRefDto,
    nullable: true,
    description: 'Linked marketplace sub category (MSC), null when not set',
  })
  marketplaceSubCategory?: ProductCategoryRefDto | null;

  @ApiProperty({
    type: ProductAttributesDto,
    description: 'Manage Attributes JSON: colours, sizes, materials, fits',
  })
  attributes!: ProductAttributesDto;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiPropertyOptional({ example: '2026-06-01T12:00:00.000Z' })
  createdAt?: Date;

  @ApiPropertyOptional({ example: '2026-06-01T12:00:00.000Z' })
  updatedAt?: Date;
}
