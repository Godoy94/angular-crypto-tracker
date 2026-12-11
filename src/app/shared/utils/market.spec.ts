import { coin } from '../../testing/fixtures';
import { nextSort, searchCoins, sortCoins } from './market';

const COINS = [
  coin({ id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', market_cap_rank: 1, current_price: 300, price_change_percentage_24h: -2, market_cap: 900 }),
  coin({ id: 'ethereum', name: 'Ethereum', symbol: 'eth', market_cap_rank: 2, current_price: 10, price_change_percentage_24h: 5, market_cap: 500 }),
  coin({ id: 'solana', name: 'Solana', symbol: 'sol', market_cap_rank: 3, current_price: null, price_change_percentage_24h: 1, market_cap: 100 }),
  coin({ id: 'cardano', name: 'Cardano', symbol: 'ada', market_cap_rank: null, current_price: 2, price_change_percentage_24h: null, market_cap: 50 }),
];

describe('market utils', () => {
  describe('searchCoins', () => {
    it('matches name, symbol and id ignoring case and accents', () => {
      expect(searchCoins(COINS, 'BIT').map((c) => c.id)).toEqual(['bitcoin']);
      expect(searchCoins(COINS, 'eth').map((c) => c.id)).toEqual(['ethereum']);
      expect(searchCoins(COINS, 'solana').map((c) => c.id)).toEqual(['solana']);
    });

    it('returns all coins for an empty query', () => {
      expect(searchCoins(COINS, '  ')).toHaveLength(4);
    });

    it('returns empty when nothing matches', () => {
      expect(searchCoins(COINS, 'zzz')).toEqual([]);
    });
  });

  describe('sortCoins', () => {
    it('sorts by rank ascending', () => {
      expect(sortCoins(COINS, { key: 'rank', direction: 'asc' }).map((c) => c.id)).toEqual([
        'bitcoin',
        'ethereum',
        'solana',
        'cardano',
      ]);
    });

    it('sorts by price descending with nulls last', () => {
      expect(sortCoins(COINS, { key: 'price', direction: 'desc' }).map((c) => c.id)).toEqual([
        'bitcoin',
        'ethereum',
        'cardano',
        'solana',
      ]);
    });

    it('sorts by 24h change ascending with nulls last', () => {
      expect(sortCoins(COINS, { key: 'change', direction: 'asc' }).map((c) => c.id)).toEqual([
        'bitcoin',
        'solana',
        'ethereum',
        'cardano',
      ]);
    });

    it('sorts by name and market cap', () => {
      expect(sortCoins(COINS, { key: 'name', direction: 'asc' }).map((c) => c.id)).toEqual([
        'bitcoin',
        'cardano',
        'ethereum',
        'solana',
      ]);
      expect(sortCoins(COINS, { key: 'marketCap', direction: 'asc' })[0].id).toBe('cardano');
    });

    it('does not mutate the input', () => {
      const copy = [...COINS];
      sortCoins(COINS, { key: 'price', direction: 'desc' });
      expect(COINS).toEqual(copy);
    });
  });

  describe('nextSort', () => {
    it('uses the default direction for a new column and toggles on the same column', () => {
      expect(nextSort({ key: 'rank', direction: 'asc' }, 'price')).toEqual({ key: 'price', direction: 'desc' });
      expect(nextSort({ key: 'price', direction: 'desc' }, 'price')).toEqual({ key: 'price', direction: 'asc' });
      expect(nextSort({ key: 'price', direction: 'asc' }, 'name')).toEqual({ key: 'name', direction: 'asc' });
    });
  });
});
