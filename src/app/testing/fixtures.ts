import { MarketCoin } from '../core/models/crypto.models';

/** Subconjunto pequeno e controlado do top 50, para testes determinísticos. */
export function coin(overrides: Partial<MarketCoin> & { id: string }): MarketCoin {
  return {
    symbol: overrides.id.slice(0, 3),
    name: overrides.id,
    image: '',
    market_cap_rank: null,
    current_price: null,
    market_cap: null,
    total_volume: null,
    high_24h: null,
    low_24h: null,
    price_change_percentage_24h: null,
    circulating_supply: null,
    ath: null,
    last_updated: null,
    ...overrides,
  };
}

export const MARKET_BRL: MarketCoin[] = [
  coin({
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    market_cap_rank: 1,
    current_price: 300_000,
    market_cap: 6e12,
    price_change_percentage_24h: -2.5,
    sparkline_in_7d: { price: [310_000, 305_000, 300_000] },
  }),
  coin({
    id: 'ethereum',
    symbol: 'eth',
    name: 'Ethereum',
    market_cap_rank: 2,
    current_price: 10_000,
    market_cap: 1.2e12,
    price_change_percentage_24h: 3.1,
    sparkline_in_7d: { price: [9_500, 9_800, 10_000] },
  }),
  coin({
    id: 'tether',
    symbol: 'usdt',
    name: 'Tether',
    market_cap_rank: 3,
    current_price: 5.5,
    market_cap: 8e11,
    price_change_percentage_24h: 0.2,
  }),
  coin({
    id: 'solana',
    symbol: 'sol',
    name: 'Solana',
    market_cap_rank: 4,
    current_price: 500,
    market_cap: 2e11,
    price_change_percentage_24h: 7.4,
  }),
];
