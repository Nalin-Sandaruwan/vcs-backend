import { PartialType } from '@nestjs/swagger';
import { CreateMarketplaceCategoryDto } from './create-marketplace-category.dto';

export class UpdateMarketplaceCategoryDto extends PartialType(CreateMarketplaceCategoryDto) {}
