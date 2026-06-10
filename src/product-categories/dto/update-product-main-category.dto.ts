import { PartialType } from '@nestjs/swagger';
import { CreateProductMainCategoryDto } from './create-product-main-category.dto';

export class UpdateProductMainCategoryDto extends PartialType(
  CreateProductMainCategoryDto,
) {}
