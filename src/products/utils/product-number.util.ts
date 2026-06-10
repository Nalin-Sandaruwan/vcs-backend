const PRODUCT_NUMBER_PREFIX = 'PRD';
const PRODUCT_NUMBER_PAD_LENGTH = 4;

/** Formats a sequence number as a product number (e.g. 1 → PRD0001). */
export function formatProductNumber(sequence: number): string {
  if (!Number.isInteger(sequence) || sequence < 1) {
    throw new Error('Product sequence must be a positive integer');
  }
  return `${PRODUCT_NUMBER_PREFIX}${String(sequence).padStart(PRODUCT_NUMBER_PAD_LENGTH, '0')}`;
}

export function parseProductNumberSequence(productNumber: string): number | null {
  const match = /^PRD(\d+)$/i.exec(productNumber.trim());
  if (!match) return null;
  const sequence = Number.parseInt(match[1], 10);
  return Number.isNaN(sequence) ? null : sequence;
}

export function maxProductNumberSequence(productNumbers: string[]): number {
  let max = 0;
  for (const productNumber of productNumbers) {
    const sequence = parseProductNumberSequence(productNumber);
    if (sequence !== null && sequence > max) {
      max = sequence;
    }
  }
  return max;
}

export function isProductNumber(productNumber: string): boolean {
  return parseProductNumberSequence(productNumber) !== null;
}
