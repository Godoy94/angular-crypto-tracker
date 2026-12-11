import { formatAmount, formatCompact, formatPercent, formatPrice } from './format';

const norm = (s: string) => s.replace(/\s/g, ' ');

describe('format utils', () => {
  describe('formatPrice', () => {
    it('formats BRL in pt-BR', () => {
      expect(norm(formatPrice(271598, 'brl'))).toBe('R$ 271.598,00');
    });

    it('formats USD with en-US separators', () => {
      expect(norm(formatPrice(1234.5, 'usd'))).toBe('US$ 1,234.50');
    });

    it('uses more decimals for small prices', () => {
      expect(norm(formatPrice(0.271324, 'brl'))).toBe('R$ 0,271324');
      expect(norm(formatPrice(0.00001863, 'brl'))).toBe('R$ 0,00001863');
    });

    it('returns a dash for missing values', () => {
      expect(formatPrice(null, 'brl')).toBe('—');
      expect(formatPrice(undefined, 'usd')).toBe('—');
    });
  });

  describe('formatCompact', () => {
    it('uses tri/bi/mi suffixes', () => {
      expect(norm(formatCompact(5.465e12, 'brl'))).toBe('R$ 5,47 tri');
      expect(norm(formatCompact(186.68e9, 'brl'))).toBe('R$ 186,68 bi');
      expect(norm(formatCompact(12.5e6, 'usd'))).toBe('US$ 12,5 mi');
    });

    it('falls back to the full price for small values', () => {
      expect(norm(formatCompact(950, 'brl'))).toBe('R$ 950,00');
    });
  });

  describe('formatPercent', () => {
    it('adds sign and uses pt-BR decimals', () => {
      expect(formatPercent(2.345)).toBe('+2,35%');
      expect(formatPercent(-5.30833)).toBe('−5,31%');
      expect(formatPercent(0)).toBe('0,00%');
      expect(formatPercent(null)).toBe('—');
    });
  });

  describe('formatAmount', () => {
    it('limits decimals for large amounts', () => {
      expect(formatAmount(20_123_081.25)).toBe('20.123.081');
      expect(formatAmount(0.5)).toBe('0,5');
      expect(formatAmount(null)).toBe('—');
    });
  });
});
