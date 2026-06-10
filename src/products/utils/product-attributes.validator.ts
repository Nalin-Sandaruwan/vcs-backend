import { BadRequestException } from '@nestjs/common';
import type { ProductSizesAttribute } from '../entities/product-attributes.types';

/** Collects normalized single size values available for size ranges. */
export function getSingleSizeValues(
  sizes: ProductSizesAttribute,
): Set<string> {
  return new Set(
    sizes.singleSizes
      .map((item) => item.size.trim())
      .filter((size) => size.length > 0),
  );
}

/**
 * Size ranges may only reference values that exist in `singleSizes`.
 * Ranges cannot introduce sizes that were not added as single sizes first.
 */
export function assertSizeRangesUseSingleSizesOnly(
  sizes: ProductSizesAttribute,
): void {
  const allowed = getSingleSizeValues(sizes);

  if (sizes.sizeRanges.length === 0) {
    return;
  }

  if (allowed.size === 0) {
    throw new BadRequestException(
      'Size ranges require at least one entry in singleSizes. Add single sizes before creating a range.',
    );
  }

  for (const range of sizes.sizeRanges) {
    if (!range.sizes?.length) {
      throw new BadRequestException(
        `Size range "${range.rangeName}" must include at least one size from singleSizes.`,
      );
    }

    const invalid: string[] = [];
    for (const size of range.sizes) {
      const normalized = size.trim();
      if (!normalized || !allowed.has(normalized)) {
        invalid.push(size);
      }
    }

    if (invalid.length > 0) {
      throw new BadRequestException(
        `Size range "${range.rangeName}" contains sizes not defined in singleSizes: ${invalid.join(', ')}. ` +
          `Allowed values: ${[...allowed].join(', ')}.`,
      );
    }
  }
}
