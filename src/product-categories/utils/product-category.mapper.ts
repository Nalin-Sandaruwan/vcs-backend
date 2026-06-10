import { ProductCategoryResponseDto } from '../dto/product-category-response.dto';
import { ProductMainCategory } from '../entities/product-main-category.entity';
import { ProductSubCategory } from '../entities/product-sub-category.entity';

export function toMainCategoryResponse(
  main: ProductMainCategory,
  options?: { includeSubCategories?: boolean },
): ProductCategoryResponseDto {
  const response: ProductCategoryResponseDto = {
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
  sub: ProductSubCategory,
): ProductCategoryResponseDto {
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
