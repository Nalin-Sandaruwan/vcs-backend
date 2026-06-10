import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
export enum MarketplaceCategoryType {
  MAIN = 'main',
  SUB = 'sub',
}

/** Legacy unified create DTO — prefer main/sub-specific DTOs for new clients. */
export class CreateMarketplaceCategoryDto {
  @ApiProperty({ description: 'Name of the marketplace category', maxLength: 150 })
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
    enum: MarketplaceCategoryType,
    description: 'main = top-level category, sub = child under a main category',
  })
  @IsEnum(MarketplaceCategoryType)
  categoryType!: MarketplaceCategoryType;

  @ApiPropertyOptional({
    example: 'MC001',
    description: 'Parent main category id — required when categoryType is sub',
  })
  @ValidateIf((dto) => dto.categoryType === MarketplaceCategoryType.SUB)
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
