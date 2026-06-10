const SUB_CATEGORY_ID_PREFIX = 'MSC';
const SUB_CATEGORY_ID_PAD_LENGTH = 3;

/** Formats a sequence number as a sub category id (e.g. 1 → MSC001). */
export function formatMarketplaceSubCategoryId(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error('Sub category sequence must be a positive integer');
  }
  return `${SUB_CATEGORY_ID_PREFIX}${String(sequence).padStart(SUB_CATEGORY_ID_PAD_LENGTH, '0')}`;
}

/** Parses MSC001-style ids; returns null when the value is not a sub category code. */
export function parseMarketplaceSubCategorySequence(id: string): number | null {
  const match = /^MSC(\d+)$/i.exec(id.trim());
  if (!match) return null;
  const sequence = Number.parseInt(match[1], 10);
  return Number.isNaN(sequence) ? null : sequence;
}

/** Returns the highest numeric suffix from existing sub category ids. */
export function maxMarketplaceSubCategorySequence(ids: string[]): number {
  let max = 0;
  for (const id of ids) {
    const sequence = parseMarketplaceSubCategorySequence(id);
    if (sequence !== null && sequence > max) {
      max = sequence;
    }
  }
  return max;
}

export function isMarketplaceSubCategoryId(id: string): boolean {
  return parseMarketplaceSubCategorySequence(id) !== null;
}
