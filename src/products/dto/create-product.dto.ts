import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ProductAttributesDto } from './product-attributes.dto';

export class CreateProductDto {
  @ApiProperty({
    example: 'Classic Cotton T-Shirt',
    maxLength: 200,
    description: 'Product display name',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @ApiPropertyOptional({
    example: 'Soft breathable cotton tee',
    description: 'Long-form product description',
  })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional({
    example: 'MPC0001',
    nullable: true,
    description:
      'Optional product main category (MPC). Omit or null for none. Pair with productSubCategoryId when both are set.',
  })
  @IsOptional()
  @ValidateIf((_, value) => value != null && value !== '')
  @IsString()
  @MaxLength(12)
  productMainCategoryId?: string | null;

  @ApiPropertyOptional({
    example: 'SPC0001',
    nullable: true,
    description:
      'Optional product sub category (SPC). If only sub is sent, main is inferred from the sub parent.',
  })
  @IsOptional()
  @ValidateIf((_, value) => value != null && value !== '')
  @IsString()
  @MaxLength(12)
  productSubCategoryId?: string | null;

  @ApiPropertyOptional({
    example: 'MC001',
    nullable: true,
    description:
      'Optional marketplace main category (MC). Omit or null for none.',
  })
  @IsOptional()
  @ValidateIf((_, value) => value != null && value !== '')
  @IsString()
  @MaxLength(10)
  marketplaceMainCategoryId?: string | null;

  @ApiPropertyOptional({
    example: 'MSC003',
    nullable: true,
    description:
      'Optional marketplace sub category (MSC). If only sub is sent, main is inferred from the sub parent.',
  })
  @IsOptional()
  @ValidateIf((_, value) => value != null && value !== '')
  @IsString()
  @MaxLength(10)
  marketplaceSubCategoryId?: string | null;

  @ApiPropertyOptional({
    type: ProductAttributesDto,
    description:
      'Manage Attributes tabs: colours, sizes (singleSizes + sizeRanges), materials, fits. Size ranges must use values from singleSizes.',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ProductAttributesDto)
  attributes?: ProductAttributesDto;
}
