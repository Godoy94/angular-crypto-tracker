import { TestBed } from '@angular/core/testing';
import { MockDataService } from './mock-data.service';

describe('MockDataService', () => {
  let service: MockDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MockDataService);
  });

  it('bundles the top 50 coins in BRL and USD', () => {
    expect(service.getMarkets('brl')).toHaveLength(50);
    expect(service.getMarkets('usd')).toHaveLength(50);
    expect(service.getMarkets('brl')[0].id).toBe('bitcoin');
    expect(service.getMarkets('brl')[0].current_price!).toBeGreaterThan(service.getMarkets('usd')[0].current_price!);
  });

  it('returns copies so callers cannot mutate the bundled data', () => {
    const first = service.getMarkets('brl');
    first[0].current_price = 1;
    expect(service.getMarkets('brl')[0].current_price).not.toBe(1);
  });

  it('generates charts that end at the current price', () => {
    const now = Date.UTC(2026, 11, 10);
    for (const days of ['1', '7', '30', '365'] as const) {
      const chart = service.getChart('solana', 'brl', days, now);
      const coin = service.findCoin('brl', 'solana')!;
      expect(chart.length).toBeGreaterThan(10);
      expect(chart[chart.length - 1].price).toBeCloseTo(coin.current_price!, 6);
      expect(chart[chart.length - 1].time).toBe(now);
      expect(chart[0].time).toBeLessThan(now);
    }
  });

  it('is deterministic per coin', () => {
    const a = service.getChart('cardano', 'usd', '30', 0);
    const b = service.getChart('cardano', 'usd', '30', 0);
    expect(a).toEqual(b);
    const other = service.getChart('dogecoin', 'usd', '30', 0);
    expect(other.map((p) => p.price / p.price)).not.toEqual([]);
  });
});
