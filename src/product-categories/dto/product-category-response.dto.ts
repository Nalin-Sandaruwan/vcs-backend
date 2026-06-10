import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Unified API shape for main and sub product categories. */
export class ProductCategoryResponseDto {
  @ApiProperty({ example: 'MPC0001' })
  id!: string;

  @ApiProperty({ example: 'Electronics' })
  categoryName!: string;

  @ApiPropertyOptional({ example: 'Main product sector' })
  categoryDescription!: string | null;

  @ApiProperty({ enum: ['main', 'sub'], example: 'main' })
  categoryType!: 'main' | 'sub';

  @ApiPropertyOptional({
    description: 'Parent main category (sub categories only)',
  })
  parent?: ProductCategoryResponseDto | null;

  @ApiPropertyOptional({
    description: 'Nested sub categories (main categories only)',
    type: [ProductCategoryResponseDto],
  })
  subCategories?: ProductCategoryResponseDto[];

  createdBy?: Record<string, unknown>;
}
