import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Create a sub product category under an existing main (parent from URL). */
export class CreateProductSubCategoryDto {
  @ApiProperty({ description: 'Sub product category name', maxLength: 150 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(150)
  categoryName!: string;

  @ApiPropertyOptional({ description: 'Optional description', maxLength: 255 })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  categoryDescription?: string;

  @ApiPropertyOptional({
    description: 'UID of creator (usually inferred from auth)',
  })
  @IsOptional()
  @IsString()
  createdByUid?: string;
}
