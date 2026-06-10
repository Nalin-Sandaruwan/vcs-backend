import { MarketplaceCategoryResponseDto } from '../dto/marketplace-category-response.dto';
import { MarketplaceMainCategory } from '../entities/marketplace-main-category.entity';
import { MarketplaceSubCategory } from '../entities/marketplace-sub-category.entity';

export function toMainCategoryResponse(
  main: MarketplaceMainCategory,
  options?: { includeSubCategories?: boolean },
): MarketplaceCategoryResponseDto {
  const response: MarketplaceCategoryResponseDto = {
    id: main.id,
    categoryName: main.categoryName,
    categoryDescription: main.categoryDescription,
    categoryType: 'main',
    parent: null,
    createdBy: main.createdBy as unknown as Record<string, unknown>,
  };

  if (options?.includeSubCategories && main.subCategories) {
    response.subCategories = main.subCategories.map((sub) =>
      toSubCategoryResponse(sub),
    );
  }

  return response;
}

export function toSubCategoryResponse(
  sub: MarketplaceSubCategory,
): MarketplaceCategoryResponseDto {
  return {
    id: sub.id,
    categoryName: sub.categoryName,
    categoryDescription: sub.categoryDescription,
    categoryType: 'sub',
    parent: sub.mainCategory
      ? {
          id: sub.mainCategory.id,
          categoryName: sub.mainCategory.categoryName,
          categoryDescription: sub.mainCategory.categoryDescription,
          categoryType: 'main',
        }
      : null,
    createdBy: sub.createdBy as unknown as Record<string, unknown>,
  };
}
