const SUB_CATEGORY_ID_PREFIX = 'SPC';
const SUB_CATEGORY_ID_PAD_LENGTH = 4;

/** Formats a sequence number as a sub product category id (e.g. 1 → SPC0001). */
export function formatProductSubCategoryId(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error('Sub product category sequence must be a positive integer');
  }
  return `${SUB_CATEGORY_ID_PREFIX}${String(sequence).padStart(SUB_CATEGORY_ID_PAD_LENGTH, '0')}`;
}

/** Parses SPC0001-style ids; returns null when the value is not a sub product category code. */
export function parseProductSubCategorySequence(id: string): number | null {
  const match = /^SPC(\d+)$/i.exec(id.trim());
  if (!match) return null;
  const sequence = Number.parseInt(match[1], 10);
  return Number.isNaN(sequence) ? null : sequence;
}

/** Returns the highest numeric suffix from existing sub product category ids. */
export function maxProductSubCategorySequence(ids: string[]): number {
  let max = 0;
  for (const id of ids) {
    const sequence = parseProductSubCategorySequence(id);
    if (sequence !== null && sequence > max) {
      max = sequence;
    }
  }
  return max;
}

export function isProductSubCategoryId(id: string): boolean {
  return parseProductSubCategorySequence(id) !== null;
}
