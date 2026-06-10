import { ProductResponseDto } from '../dto/product-response.dto';
import { Product } from '../entities/product.entity';
import {
  EMPTY_PRODUCT_ATTRIBUTES,
  EMPTY_PRODUCT_SIZES,
  type ProductAttributes,
  type ProductSingleSizeItem,
  type ProductSizeRangeItem,
  type ProductSizesAttribute,
} from '../entities/product-attributes.types';
import type {
  ProductAttributesDto,
  ProductSizesAttributeDto,
} from '../dto/product-attributes.dto';
import { assertSizeRangesUseSingleSizesOnly } from './product-attributes.validator';

/** Legacy flat union item before singleSizes/sizeRanges split */
type LegacySizeItem =
  | { kind: 'size'; size: string }
  | { kind: 'range'; rangeName: string; sizes: string[] };

/** Stored JSON may still use the old addSizes key */
type SizesInput =
  | ProductSizesAttribute
  | ProductSizesAttributeDto
  | LegacySizeItem[]
  | ({
      addSizes?: ProductSingleSizeItem[];
      singleSizes?: ProductSingleSizeItem[];
      sizeRanges?: ProductSizeRangeItem[];
    })
  | null
  | undefined;

function isLegacySizesArray(sizes: unknown): sizes is LegacySizeItem[] {
  return Array.isArray(sizes);
}

export function normalizeSizes(sizes?: SizesInput): ProductSizesAttribute {
  if (!sizes) {
    return { ...EMPTY_PRODUCT_SIZES };
  }

  if (isLegacySizesArray(sizes)) {
    const singleSizes: ProductSingleSizeItem[] = [];
    const sizeRanges: ProductSizeRangeItem[] = [];

    for (const item of sizes) {
      if (item.kind === 'size' && item.size) {
        singleSizes.push({ size: item.size });
      } else if (item.kind === 'range' && item.rangeName && item.sizes?.length) {
        sizeRanges.push({
          rangeName: item.rangeName,
          sizes: item.sizes,
        });
      }
    }

    return { singleSizes, sizeRanges };
  }

  const record = sizes as {
    addSizes?: ProductSingleSizeItem[];
    singleSizes?: ProductSingleSizeItem[];
    sizeRanges?: ProductSizeRangeItem[];
  };

  return {
    singleSizes: record.singleSizes ?? record.addSizes ?? [],
    sizeRanges: record.sizeRanges ?? [],
  };
}

/**
 * Merges a partial sizes patch onto the current value.
 * sizeRanges are validated against the resulting singleSizes set.
 */
export function mergeSizesAttribute(
  current: ProductSizesAttribute,
  patch?: ProductSizesAttributeDto,
): ProductSizesAttribute {
  if (!patch) {
    return normalizeSizes(current);
  }

  const merged: ProductSizesAttribute = {
    singleSizes:
      patch.singleSizes !== undefined
        ? normalizeSizes({ singleSizes: patch.singleSizes, sizeRanges: [] })
            .singleSizes
        : [...current.singleSizes],
    sizeRanges:
      patch.sizeRanges !== undefined
        ? normalizeSizes({ singleSizes: [], sizeRanges: patch.sizeRanges })
            .sizeRanges
        : [...current.sizeRanges],
  };

  assertSizeRangesUseSingleSizesOnly(merged);
  return merged;
}

function normalizeAttributes(
  attributes?: ProductAttributes | ProductAttributesDto | null,
): ProductAttributes {
  if (!attributes) {
    return { ...EMPTY_PRODUCT_ATTRIBUTES };
  }

  return {
    colours: attributes.colours ?? [],
    sizes: normalizeSizes(attributes.sizes),
    materials: attributes.materials ?? [],
    fits: attributes.fits ?? [],
  };
}

function toCategoryRef(
  category: { id: string; categoryName: string } | null | undefined,
) {
  if (!category) return null;
  return {
    id: category.id,
    categoryName: category.categoryName,
  };
}

export function toProductResponse(product: Product): ProductResponseDto {
  return {
    productNumber: product.productNumber,
    id: product.productNumber,
    name: product.name,
    description: product.description,
    productMainCategory: toCategoryRef(product.productMainCategory),
    productSubCategory: toCategoryRef(product.productSubCategory),
    marketplaceMainCategory: toCategoryRef(product.marketplaceMainCategory),
    marketplaceSubCategory: toCategoryRef(product.marketplaceSubCategory),
    attributes: normalizeAttributes(product.attributes),
    isActive: product.isActive,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

export function mergeProductAttributes(
  current: ProductAttributes,
  patch?: ProductAttributesDto,
): ProductAttributes {
  if (!patch) {
    return normalizeAttributes(current);
  }

  const currentNormalized = normalizeAttributes(current);

  return {
    colours: patch.colours ?? currentNormalized.colours,
    sizes: mergeSizesAttribute(currentNormalized.sizes, patch.sizes),
    materials: patch.materials ?? currentNormalized.materials,
    fits: patch.fits ?? currentNormalized.fits,
  };
}
