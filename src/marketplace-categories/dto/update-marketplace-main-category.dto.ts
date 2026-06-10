import { PartialType } from '@nestjs/swagger';
import { CreateMarketplaceMainCategoryDto } from './create-marketplace-main-category.dto';

export class UpdateMarketplaceMainCategoryDto extends PartialType(
  CreateMarketplaceMainCategoryDto,
) {}
