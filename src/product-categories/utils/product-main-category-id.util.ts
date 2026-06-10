const MAIN_CATEGORY_ID_PREFIX = 'MPC';
const MAIN_CATEGORY_ID_PAD_LENGTH = 4;

/** Formats a sequence number as a main product category id (e.g. 1 → MPC0001). */
export function formatProductMainCategoryId(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error('Main product category sequence must be a positive integer');
  }
  return `${MAIN_CATEGORY_ID_PREFIX}${String(sequence).padStart(MAIN_CATEGORY_ID_PAD_LENGTH, '0')}`;
}

/** Parses MPC0001-style ids; returns null when the value is not a main product category code. */
export function parseProductMainCategorySequence(id: string): number | null {
  const match = /^MPC(\d+)$/i.exec(id.trim());
  if (!match) return null;
  const sequence = Number.parseInt(match[1], 10);
  return Number.isNaN(sequence) ? null : sequence;
}

/** Returns the highest numeric suffix from existing main product category ids. */
export function maxProductMainCategorySequence(ids: string[]): number {
  let max = 0;
  for (const id of ids) {
    const sequence = parseProductMainCategorySequence(id);
    if (sequence !== null && sequence > max) {
      max = sequence;
    }
  }
  return max;
}

export function isProductMainCategoryId(id: string): boolean {
  return parseProductMainCategorySequence(id) !== null;
}
