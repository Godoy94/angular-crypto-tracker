import { Injectable } from '@angular/core';
import { BTC_SHAPE } from '../data/btc-shape.data';
import { MOCK_MARKETS } from '../data/mock-markets.data';
import { ChartPeriod, ChartPoint, Currency, MarketCoin } from '../models/crypto.models';

const STABLECOINS = new Set(['usdt', 'usdc', 'usds', 'dai', 'usde', 'rlusd', 'pyusd', 'usdg', 'usd1', 'u', 'usdf', 'ousd']);

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Gerador pseudoaleatório determinístico (mulberry32). */
function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Dados de exemplo empacotados no app, usados como fallback da API. */
@Injectable({ providedIn: 'root' })
export class MockDataService {
  getMarkets(currency: Currency): MarketCoin[] {
    return MOCK_MARKETS[currency].map((coin) => ({ ...coin }));
  }

  findCoin(currency: Currency, id: string): MarketCoin | undefined {
    return this.getMarkets(currency).find((coin) => coin.id === id);
  }

  /**
   * Gera um histórico plausível terminando no preço atual da moeda. Usa a forma real do histórico
   * do Bitcoin como base e acrescenta uma variação determinística por moeda.
   */
  getChart(id: string, currency: Currency, days: ChartPeriod, now = Date.now()): ChartPoint[] {
    const coin = this.findCoin(currency, id);
    const current = coin?.current_price ?? 1;
    const shape = BTC_SHAPE[currency][days];
    const last = shape[shape.length - 1];
    const totalHours = last[0] || 1;
    const endRatio = last[1] || 1;

    const symbol = coin?.symbol ?? id;
    const random = seededRandom(hash(`${id}:${days}:${currency}`));
    const noiseAmplitude = STABLECOINS.has(symbol) ? 0.002 : symbol === 'btc' ? 0 : 0.06 + random() * 0.08;
    // uma "onda" suave por moeda
    const phase = random() * Math.PI * 2;
    const waves = 1 + Math.floor(random() * 3);

    return shape.map(([hours, ratio], index) => {
      const progress = hours / totalHours;
      let value = (ratio / endRatio) * current;
      if (noiseAmplitude > 0 && index < shape.length - 1) {
        const wave = Math.sin(progress * Math.PI * waves + phase);
        value *= 1 + noiseAmplitude * wave * Math.sin(progress * Math.PI); // zero nas pontas
      }
      return { time: now - (totalHours - hours) * 3_600_000, price: value };
    });
  }
}
