import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Unified API shape for main and sub categories (backward compatible with the admin UI). */
export class MarketplaceCategoryResponseDto {
  @ApiProperty({ example: 'MC001' })
  id!: string;

  @ApiProperty({ example: 'Electronics' })
  categoryName!: string;

  @ApiPropertyOptional({ example: 'Main marketplace sector' })
  categoryDescription!: string | null;

  @ApiProperty({ enum: ['main', 'sub'], example: 'main' })
  categoryType!: 'main' | 'sub';

  @ApiPropertyOptional({
    description: 'Parent main category (sub categories only)',
  })
  parent?: MarketplaceCategoryResponseDto | null;

  @ApiPropertyOptional({
    description: 'Nested sub categories (main categories only)',
    type: [MarketplaceCategoryResponseDto],
  })
  subCategories?: MarketplaceCategoryResponseDto[];

  createdBy?: Record<string, unknown>;
}
