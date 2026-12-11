import { Currency, Holding, MarketCoin } from '../../core/models/crypto.models';

export interface HoldingValuation {
  holding: Holding;
  coin: MarketCoin | undefined;
  /** Preço atual convertido para a moeda exibida. */
  currentPrice: number | null;
  /** Preço médio de compra convertido para a moeda exibida. */
  buyPrice: number | null;
  invested: number | null;
  currentValue: number | null;
  profit: number | null;
  profitPercent: number | null;
}

export interface PortfolioSummary {
  invested: number;
  currentValue: number;
  profit: number;
  profitPercent: number | null;
}

/**
 * Quantos BRL vale 1 USD, estimado pelo preço das stablecoins atreladas ao dólar (USDT)
 * na lista em BRL. Usa os dados de exemplo em BRL quando a lista atual está em USD.
 */
export function deriveUsdToBrlRate(brlCoins: readonly MarketCoin[], mockBrlCoins: readonly MarketCoin[]): number | null {
  const pick = (coins: readonly MarketCoin[]) =>
    coins.find((coin) => coin.id === 'tether' && coin.current_price) ??
    coins.find((coin) => ['usd-coin', 'dai'].includes(coin.id) && coin.current_price);
  const coin = pick(brlCoins) ?? pick(mockBrlCoins);
  return coin?.current_price ?? null;
}

/** Converte um valor entre BRL e USD usando a taxa (BRL por USD). */
export function convertCurrency(value: number, from: Currency, to: Currency, usdToBrl: number | null): number | null {
  if (from === to) return value;
  if (!usdToBrl || usdToBrl <= 0) return null;
  return from === 'usd' ? value * usdToBrl : value / usdToBrl;
}

export function valueHoldings(
  holdings: readonly Holding[],
  coins: readonly MarketCoin[],
  displayCurrency: Currency,
  usdToBrl: number | null,
): HoldingValuation[] {
  const byId = new Map(coins.map((coin) => [coin.id, coin]));
  return holdings.map((holding) => {
    const coin = byId.get(holding.coinId);
    const currentPrice = coin?.current_price ?? null;
    const buyPrice = convertCurrency(holding.buyPrice, holding.currency, displayCurrency, usdToBrl);
    const invested = buyPrice === null ? null : buyPrice * holding.amount;
    const currentValue = currentPrice === null ? null : currentPrice * holding.amount;
    const profit = invested === null || currentValue === null ? null : currentValue - invested;
    const profitPercent = profit === null || !invested ? null : (profit / invested) * 100;
    return { holding, coin, currentPrice, buyPrice, invested, currentValue, profit, profitPercent };
  });
}

export function summarizePortfolio(valuations: readonly HoldingValuation[]): PortfolioSummary {
  let invested = 0;
  let currentValue = 0;
  for (const v of valuations) {
    if (v.invested === null || v.currentValue === null) continue;
    invested += v.invested;
    currentValue += v.currentValue;
  }
  const profit = currentValue - invested;
  return { invested, currentValue, profit, profitPercent: invested > 0 ? (profit / invested) * 100 : null };
}
