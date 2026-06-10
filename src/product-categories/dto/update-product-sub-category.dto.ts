import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/swagger';
import { CreateProductSubCategoryDto } from './create-product-sub-category.dto';

export class UpdateProductSubCategoryDto extends PartialType(
  CreateProductSubCategoryDto,
) {
  @ApiPropertyOptional({
    example: 'MPC0001',
    description: 'Reassign sub category to another main category',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  mainCategoryId?: string;

  @ApiPropertyOptional({
    example: 'MPC0001',
    description: 'Alias for mainCategoryId',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  parentId?: string;
}
