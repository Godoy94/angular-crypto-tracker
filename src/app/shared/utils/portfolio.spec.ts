import { Holding } from '../../core/models/crypto.models';
import { coin } from '../../testing/fixtures';
import { convertCurrency, deriveUsdToBrlRate, summarizePortfolio, valueHoldings } from './portfolio';

const COINS = [
  coin({ id: 'bitcoin', name: 'Bitcoin', current_price: 300_000 }),
  coin({ id: 'ethereum', name: 'Ethereum', current_price: 10_000 }),
  coin({ id: 'tether', name: 'Tether', current_price: 5 }),
];

function holding(overrides: Partial<Holding> = {}): Holding {
  return { id: 'h1', coinId: 'bitcoin', amount: 2, buyPrice: 100_000, currency: 'brl', date: '2026-01-01', ...overrides };
}

describe('portfolio utils', () => {
  it('derives the USD→BRL rate from USDT', () => {
    expect(deriveUsdToBrlRate(COINS, [])).toBe(5);
    expect(deriveUsdToBrlRate([], COINS)).toBe(5);
    expect(deriveUsdToBrlRate([], [])).toBeNull();
  });

  it('converts between currencies', () => {
    expect(convertCurrency(10, 'usd', 'brl', 5)).toBe(50);
    expect(convertCurrency(50, 'brl', 'usd', 5)).toBe(10);
    expect(convertCurrency(10, 'brl', 'brl', null)).toBe(10);
    expect(convertCurrency(10, 'usd', 'brl', null)).toBeNull();
  });

  it('values holdings and computes P&L', () => {
    const [v] = valueHoldings([holding()], COINS, 'brl', 5);
    expect(v.invested).toBe(200_000);
    expect(v.currentValue).toBe(600_000);
    expect(v.profit).toBe(400_000);
    expect(v.profitPercent).toBeCloseTo(200);
  });

  it('converts a buy price recorded in another currency', () => {
    const [v] = valueHoldings([holding({ buyPrice: 20_000, currency: 'usd', amount: 1 })], COINS, 'brl', 5);
    expect(v.buyPrice).toBe(100_000);
    expect(v.profit).toBe(200_000);
  });

  it('handles unknown coins', () => {
    const [v] = valueHoldings([holding({ coinId: 'ghost' })], COINS, 'brl', 5);
    expect(v.currentValue).toBeNull();
    expect(v.profit).toBeNull();
  });

  it('summarizes the portfolio ignoring incomplete rows', () => {
    const valuations = valueHoldings(
      [holding(), holding({ id: 'h2', coinId: 'ethereum', amount: 1, buyPrice: 12_000 }), holding({ id: 'h3', coinId: 'ghost' })],
      COINS,
      'brl',
      5,
    );
    const summary = summarizePortfolio(valuations);
    expect(summary.invested).toBe(212_000);
    expect(summary.currentValue).toBe(610_000);
    expect(summary.profit).toBe(398_000);
    expect(summary.profitPercent).toBeCloseTo((398_000 / 212_000) * 100);
  });

  it('returns null percent when nothing is invested', () => {
    expect(summarizePortfolio([]).profitPercent).toBeNull();
  });
});
