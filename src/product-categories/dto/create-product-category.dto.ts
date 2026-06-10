import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ProductCategoryType {
  MAIN = 'main',
  SUB = 'sub',
}

/** Unified create DTO — dispatches by categoryType. */
export class CreateProductCategoryDto {
  @ApiProperty({ description: 'Product category name', maxLength: 150 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  categoryName!: string;

  @ApiPropertyOptional({
    description: 'Optional description',
    maxLength: 255,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  categoryDescription?: string;

  @ApiProperty({
    enum: ProductCategoryType,
    description: 'main = top-level, sub = child under a main category',
  })
  @IsEnum(ProductCategoryType)
  categoryType!: ProductCategoryType;

  @ApiPropertyOptional({
    example: 'MPC0001',
    description: 'Parent main category id — required when categoryType is sub',
  })
  @ValidateIf((dto) => dto.categoryType === ProductCategoryType.SUB)
  @IsNotEmpty()
  @IsString()
  parentId?: string;

  @ApiPropertyOptional({
    description: 'UID of creator (usually inferred from auth)',
  })
  @IsOptional()
  @IsString()
  createdByUid?: string;
}
