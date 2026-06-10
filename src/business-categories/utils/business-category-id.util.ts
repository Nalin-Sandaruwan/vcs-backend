const CATEGORY_ID_PREFIX = 'BS';
const CATEGORY_ID_PAD_LENGTH = 3;

/** Formats a sequence number as a business category id (e.g. 1 → BS001). */
export function formatBusinessCategoryId(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error('Business category sequence must be a positive integer');
  }
  return `${CATEGORY_ID_PREFIX}${String(sequence).padStart(CATEGORY_ID_PAD_LENGTH, '0')}`;
}

/** Parses BS001-style ids; returns null when the value is not a category code. */
export function parseBusinessCategorySequence(id: string): number | null {
  const match = /^BS(\d+)$/i.exec(id.trim());
  if (!match) return null;
  const sequence = Number.parseInt(match[1], 10);
  return Number.isNaN(sequence) ? null : sequence;
}

/** Returns the highest numeric suffix from existing category ids. */
export function maxBusinessCategorySequence(ids: string[]): number {
  let max = 0;
  for (const id of ids) {
    const sequence = parseBusinessCategorySequence(id);
    if (sequence !== null && sequence > max) {
      max = sequence;
    }
  }
  return max;
}
