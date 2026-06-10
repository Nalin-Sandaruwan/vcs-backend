import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PartialType } from '@nestjs/swagger';
import { CreateMarketplaceSubCategoryDto } from './create-marketplace-sub-category.dto';

export class UpdateMarketplaceSubCategoryDto extends PartialType(
  CreateMarketplaceSubCategoryDto,
) {
  @ApiPropertyOptional({
    example: 'MC001',
    description: 'Reassign sub category to another main category',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  mainCategoryId?: string;

  @ApiPropertyOptional({
    example: 'MC001',
    description: 'Alias for mainCategoryId (legacy field name)',
  })
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  parentId?: string;
}
