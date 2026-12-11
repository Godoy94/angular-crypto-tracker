import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { COINGECKO_BASE_URL } from '../../core/services/coingecko-api.service';
import { flushAsync } from '../../testing/flush';
import { MARKET_BRL } from '../../testing/fixtures';
import { CoinDetail } from './coin-detail';

describe('CoinDetail page', () => {
  let fixture: ComponentFixture<CoinDetail>;
  let http: HttpTestingController;

  const el = () => fixture.nativeElement as HTMLElement;
  const chartRequests = (days?: string) =>
    http.match((r) => r.url.endsWith('/market_chart') && (days === undefined || r.params.get('days') === days));

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CoinDetail);
    fixture.componentRef.setInput('id', 'bitcoin');
    await fixture.whenStable();
    await flushAsync();
    http.match((r) => r.url === `${COINGECKO_BASE_URL}/coins/markets`).forEach((r) => r.flush(MARKET_BRL));
    await flushAsync();
  });

  it('shows the coin header and stats', async () => {
    chartRequests().forEach((r) => r.flush({ prices: [[1, 100], [2, 120]] }));
    await fixture.whenStable();
    expect(el().querySelector('h1')?.textContent).toContain('Bitcoin');
    expect(el().textContent?.replace(/\s/g, ' ')).toContain('R$ 300.000,00');
    expect(el().textContent).toContain('Máxima histórica');
  });

  it('loads the 7-day chart by default and changes period', async () => {
    const initial = chartRequests();
    expect(initial).toHaveLength(1);
    expect(initial[0].request.params.get('days')).toBe('7');
    initial[0].flush({ prices: [[1, 100], [2, 90], [3, 120]] });
    await fixture.whenStable();
    expect(el().querySelector('app-price-chart svg')).not.toBeNull();

    const button = Array.from(el().querySelectorAll<HTMLButtonElement>('.segmented button')).find(
      (b) => b.textContent?.trim() === '30D',
    )!;
    button.click();
    await fixture.whenStable();
    await flushAsync();
    const next = chartRequests('30');
    expect(next).toHaveLength(1);
    next[0].flush({ prices: [[1, 50], [2, 80]] });
    await fixture.whenStable();
    expect(el().textContent).toContain('Histórico de preço (30 dias)');
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('shows the example chart notice when the API is rate-limited', async () => {
    chartRequests().forEach((r) => r.flush({}, { status: 429, statusText: 'Too Many Requests' }));
    await fixture.whenStable();
    expect(el().textContent).toContain('Gráfico de exemplo');
  });

  it('shows not found for unknown coins', async () => {
    fixture.componentRef.setInput('id', 'nao-existe');
    await fixture.whenStable();
    await flushAsync();
    chartRequests().filter((r) => !r.cancelled).forEach((r) => r.flush({ prices: [[1, 1], [2, 2]] }));
    await fixture.whenStable();
    expect(el().textContent).toContain('Moeda não encontrada');
  });
});
