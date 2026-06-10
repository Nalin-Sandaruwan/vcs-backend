const MAIN_CATEGORY_ID_PREFIX = 'MC';
const MAIN_CATEGORY_ID_PAD_LENGTH = 3;

/** Formats a sequence number as a main category id (e.g. 1 → MC001). */
export function formatMarketplaceMainCategoryId(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error('Main category sequence must be a positive integer');
  }
  return `${MAIN_CATEGORY_ID_PREFIX}${String(sequence).padStart(MAIN_CATEGORY_ID_PAD_LENGTH, '0')}`;
}

/** Parses MC001-style ids; returns null when the value is not a main category code. */
export function parseMarketplaceMainCategorySequence(id: string): number | null {
  const match = /^MC(\d+)$/i.exec(id.trim());
  if (!match) return null;
  const sequence = Number.parseInt(match[1], 10);
  return Number.isNaN(sequence) ? null : sequence;
}

/** Returns the highest numeric suffix from existing main category ids. */
export function maxMarketplaceMainCategorySequence(ids: string[]): number {
  let max = 0;
  for (const id of ids) {
    const sequence = parseMarketplaceMainCategorySequence(id);
    if (sequence !== null && sequence > max) {
      max = sequence;
    }
  }
  return max;
}

export function isMarketplaceMainCategoryId(id: string): boolean {
  return parseMarketplaceMainCategorySequence(id) !== null;
}
