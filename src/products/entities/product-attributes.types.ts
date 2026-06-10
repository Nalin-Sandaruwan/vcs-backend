/**
 * Product attribute groups (Manage Attributes tabs).
 * Stored as JSON on `products.attributes`.
 */

export interface ProductColourAttribute {
  /** Swatch image URL or data URI for preview */
  preview?: string | null;
  name: string;
  /** Hex or CSS colour code, e.g. #1A2B3C */
  colourCode: string;
}

/** Single size — a standalone size value (e.g. "M", "42"). */
export interface ProductSingleSizeItem {
  size: string;
}

/** Size Range — a named group containing multiple sizes. */
export interface ProductSizeRangeItem {
  rangeName: string;
  sizes: string[];
}

/**
 * Sizes tab structure:
 * - singleSizes: master list of allowed size values (Add Size)
 * - sizeRanges: named groups — each range `sizes` must only use values from singleSizes
 */
export interface ProductSizesAttribute {
  singleSizes: ProductSingleSizeItem[];
  sizeRanges: ProductSizeRangeItem[];
}

export interface ProductMaterialAttribute {
  materialName: string;
  description?: string | null;
}

export interface ProductFitAttribute {
  fitsName: string;
  description?: string | null;
}

export interface ProductAttributes {
  colours: ProductColourAttribute[];
  sizes: ProductSizesAttribute;
  materials: ProductMaterialAttribute[];
  fits: ProductFitAttribute[];
}

export const EMPTY_PRODUCT_SIZES: ProductSizesAttribute = {
  singleSizes: [],
  sizeRanges: [],
};

export const EMPTY_PRODUCT_ATTRIBUTES: ProductAttributes = {
  colours: [],
  sizes: { ...EMPTY_PRODUCT_SIZES },
  materials: [],
  fits: [],
};
