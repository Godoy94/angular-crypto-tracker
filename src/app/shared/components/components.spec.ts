import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WatchlistService } from '../../core/services/watchlist.service';
import { PriceChart } from './price-chart';
import { Sparkline } from './sparkline';
import { WatchStar } from './watch-star';

describe('Sparkline', () => {
  let fixture: ComponentFixture<Sparkline>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Sparkline);
  });

  it('draws a green line when the series goes up', async () => {
    fixture.componentRef.setInput('values', [1, 2, 3]);
    await fixture.whenStable();
    const path = (fixture.nativeElement as HTMLElement).querySelector('path')!;
    expect(path.getAttribute('d')).toMatch(/^M/);
    expect(path.getAttribute('stroke')).toBe('var(--green)');
  });

  it('draws a red line when the series goes down', async () => {
    fixture.componentRef.setInput('values', [3, 1]);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('path')!.getAttribute('stroke')).toBe('var(--red)');
  });

  it('shows a dash without data', async () => {
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('svg')).toBeNull();
  });
});

describe('PriceChart', () => {
  it('renders the chart with min/max labels and accessible description', async () => {
    const fixture = TestBed.createComponent(PriceChart);
    fixture.componentRef.setInput('data', [
      { time: Date.UTC(2026, 11, 1), price: 100 },
      { time: Date.UTC(2026, 11, 2), price: 150 },
      { time: Date.UTC(2026, 11, 3), price: 120 },
    ]);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('svg')?.getAttribute('aria-label')).toContain('Gráfico de preço');
    const axis = el.querySelector('.axis--y')!.textContent!.replace(/\s/g, ' ');
    expect(axis).toContain('R$ 150,00');
    expect(axis).toContain('R$ 100,00');
  });

  it('shows an empty message without points', async () => {
    const fixture = TestBed.createComponent(PriceChart);
    fixture.componentRef.setInput('data', []);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Sem dados de gráfico.');
  });
});

describe('WatchStar', () => {
  it('toggles the watchlist and reflects the state with aria-pressed', async () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(WatchStar);
    fixture.componentRef.setInput('coinId', 'bitcoin');
    fixture.componentRef.setInput('coinName', 'Bitcoin');
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.click();
    await fixture.whenStable();
    expect(TestBed.inject(WatchlistService).has('bitcoin')).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Remover Bitcoin da watchlist');
  });
});
