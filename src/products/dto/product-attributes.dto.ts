import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsHexColor,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class ProductColourAttributeDto {
  @ApiPropertyOptional({
    example: 'https://cdn.example.com/swatches/navy.png',
    description: 'Colour swatch preview URL',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  preview?: string | null;

  @ApiProperty({ example: 'Navy Blue' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: '#1E3A5F', description: 'Hex colour code' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  @IsHexColor()
  colourCode!: string;
}

export class ProductSingleSizeItemDto {
  @ApiProperty({ example: 'M', description: 'Single size value (Add Size tab)' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  size!: string;
}

export class ProductSizeRangeItemDto {
  @ApiProperty({
    example: "Men's Standard",
    description: 'Display name for the size range group',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  rangeName!: string;

  @ApiProperty({
    type: [String],
    example: ['S', 'M', 'L', 'XL'],
    description:
      'Sizes in this range — each value must exist in attributes.sizes.singleSizes',
  })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(50)
  sizes!: string[];
}

export class ProductSizesAttributeDto {
  @ApiPropertyOptional({
    type: [ProductSingleSizeItemDto],
    description: 'Master list of allowed sizes (Add Size tab)',
    example: [{ size: 'S' }, { size: 'M' }, { size: 'L' }, { size: 'XL' }],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductSingleSizeItemDto)
  @ArrayMaxSize(100)
  singleSizes?: ProductSingleSizeItemDto[];

  @ApiPropertyOptional({
    type: [ProductSizeRangeItemDto],
    description: 'Named size groups built only from singleSizes values',
    example: [
      {
        rangeName: "Men's Standard",
        sizes: ['S', 'M', 'L', 'XL'],
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductSizeRangeItemDto)
  @ArrayMaxSize(50)
  sizeRanges?: ProductSizeRangeItemDto[];
}

export class ProductMaterialAttributeDto {
  @ApiProperty({ example: '100% Organic Cotton' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  materialName!: string;

  @ApiPropertyOptional({ example: 'Breathable and soft finish' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;
}

export class ProductFitAttributeDto {
  @ApiProperty({ example: 'Slim Fit' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fitsName!: string;

  @ApiPropertyOptional({
    example: 'Closer to the body with tapered sleeves',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;
}

export class ProductAttributesDto {
  @ApiPropertyOptional({
    type: [ProductColourAttributeDto],
    description: 'Colours tab — preview, name, colourCode',
    example: [
      {
        preview: 'https://cdn.example.com/swatches/navy.png',
        name: 'Navy Blue',
        colourCode: '#1E3A5F',
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductColourAttributeDto)
  @ArrayMaxSize(100)
  colours?: ProductColourAttributeDto[];

  @ApiPropertyOptional({
    type: ProductSizesAttributeDto,
    description: 'Sizes tab — singleSizes (master list) + sizeRanges (subsets)',
    example: {
      singleSizes: [{ size: 'S' }, { size: 'M' }, { size: 'L' }],
      sizeRanges: [
        { rangeName: 'Core sizes', sizes: ['S', 'M', 'L'] },
      ],
    },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ProductSizesAttributeDto)
  sizes?: ProductSizesAttributeDto;

  @ApiPropertyOptional({
    type: [ProductMaterialAttributeDto],
    description: 'Materials tab — materialName, description',
    example: [{ materialName: '100% Cotton', description: 'Soft weave' }],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductMaterialAttributeDto)
  @ArrayMaxSize(100)
  materials?: ProductMaterialAttributeDto[];

  @ApiPropertyOptional({
    type: [ProductFitAttributeDto],
    description: 'Fits tab — fitsName, description',
    example: [{ fitsName: 'Regular Fit', description: 'Standard cut' }],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductFitAttributeDto)
  @ArrayMaxSize(100)
  fits?: ProductFitAttributeDto[];
}
