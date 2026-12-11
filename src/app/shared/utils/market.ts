import { MarketCoin } from '../../core/models/crypto.models';

export type SortKey = 'rank' | 'name' | 'price' | 'change' | 'marketCap';
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  key: SortKey;
  direction: SortDirection;
}

/** Direção inicial ao clicar em uma coluna. */
export const DEFAULT_DIRECTION: Record<SortKey, SortDirection> = {
  rank: 'asc',
  name: 'asc',
  price: 'desc',
  change: 'desc',
  marketCap: 'desc',
};

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Busca por nome, símbolo ou id (ignora acentos e maiúsculas). */
export function searchCoins(coins: readonly MarketCoin[], query: string): MarketCoin[] {
  const q = normalize(query);
  if (!q) return [...coins];
  return coins.filter(
    (coin) => normalize(coin.name).includes(q) || normalize(coin.symbol).includes(q) || normalize(coin.id).includes(q),
  );
}

function value(coin: MarketCoin, key: SortKey): number | string | null {
  switch (key) {
    case 'rank':
      return coin.market_cap_rank;
    case 'name':
      return normalize(coin.name);
    case 'price':
      return coin.current_price;
    case 'change':
      return coin.price_change_percentage_24h;
    case 'marketCap':
      return coin.market_cap;
  }
}

/** Ordena sem mutar a lista; valores nulos ficam sempre no fim. */
export function sortCoins(coins: readonly MarketCoin[], sort: SortState): MarketCoin[] {
  const factor = sort.direction === 'asc' ? 1 : -1;
  return [...coins].sort((a, b) => {
    const va = value(a, sort.key);
    const vb = value(b, sort.key);
    if (va === null && vb === null) return 0;
    if (va === null) return 1;
    if (vb === null) return -1;
    if (typeof va === 'string' && typeof vb === 'string') return va.localeCompare(vb, 'pt-BR') * factor;
    return ((va as number) - (vb as number)) * factor;
  });
}

/** Alterna a direção se a coluna já está ativa; senão usa a direção padrão da coluna. */
export function nextSort(current: SortState, key: SortKey): SortState {
  if (current.key !== key) return { key, direction: DEFAULT_DIRECTION[key] };
  return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' };
}
