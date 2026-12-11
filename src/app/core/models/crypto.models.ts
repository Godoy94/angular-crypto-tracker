/** Moedas de cotação suportadas. */
export type Currency = 'brl' | 'usd';

export const CURRENCIES: readonly Currency[] = ['brl', 'usd'];

/** Linha da tabela de mercado (subconjunto de /coins/markets). */
export interface MarketCoin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  market_cap_rank: number | null;
  current_price: number | null;
  market_cap: number | null;
  total_volume: number | null;
  high_24h: number | null;
  low_24h: number | null;
  price_change_percentage_24h: number | null;
  circulating_supply: number | null;
  ath: number | null;
  last_updated: string | null;
  sparkline_in_7d?: { price: number[] };
}

/** Períodos do gráfico de detalhe. */
export type ChartPeriod = '1' | '7' | '30' | '365';

export interface ChartPoint {
  /** Timestamp em ms. */
  time: number;
  price: number;
}

/** Origem dos dados exibidos. */
export type DataSource = 'live' | 'mock';

/** Posição da carteira simulada. */
export interface Holding {
  id: string;
  coinId: string;
  amount: number;
  /** Preço médio de compra na moeda `currency`. */
  buyPrice: number;
  currency: Currency;
  /** Data da compra (AAAA-MM-DD). */
  date: string;
}

export type NewHolding = Omit<Holding, 'id'>;
