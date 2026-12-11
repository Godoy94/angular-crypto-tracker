import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { COINGECKO_BASE_URL } from '../../core/services/coingecko-api.service';
import { CurrencyService } from '../../core/services/currency.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { flushAsync } from '../../testing/flush';
import { MARKET_BRL } from '../../testing/fixtures';
import { Market } from './market';

describe('Market page', () => {
  let fixture: ComponentFixture<Market>;
  let http: HttpTestingController;

  const el = () => fixture.nativeElement as HTMLElement;
  const rows = () => Array.from(el().querySelectorAll('tbody tr'));
  const names = () => rows().map((r) => r.querySelector('.coin__name')?.textContent?.trim());
  const headerButton = (text: string) =>
    Array.from(el().querySelectorAll<HTMLButtonElement>('thead button')).find((b) => b.textContent?.includes(text))!;

  async function flushMarkets(): Promise<void> {
    await flushAsync();
    http.match((r) => r.url === `${COINGECKO_BASE_URL}/coins/markets`).forEach((r) => r.flush(MARKET_BRL));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Market);
    await fixture.whenStable();
  });

  it('shows a loading skeleton before data arrives', () => {
    expect(el().querySelector('[aria-label="Carregando cotações"]')).not.toBeNull();
  });

  it('renders the market table with prices in BRL', async () => {
    await flushMarkets();
    await fixture.whenStable();

    expect(rows()).toHaveLength(4);
    expect(names()).toEqual(['Bitcoin', 'Ethereum', 'Tether', 'Solana']);
    expect(rows()[0].textContent?.replace(/\s/g, ' ')).toContain('R$ 300.000,00');
    expect(el().querySelectorAll('app-sparkline')).toHaveLength(4);
  });

  it('switches prices to USD', async () => {
    await flushMarkets();
    TestBed.inject(CurrencyService).set('usd');
    await flushAsync();
    http.match((r) => r.url === `${COINGECKO_BASE_URL}/coins/markets`).forEach((r) => r.flush(MARKET_BRL));
    await fixture.whenStable();
    expect(el().querySelector('thead')?.textContent).toContain('Preço (USD)');
    expect(rows()[0].textContent?.replace(/\s/g, ' ')).toContain('US$ 300,000.00');
  });

  it('filters coins by search', async () => {
    await flushMarkets();
    const input = el().querySelector<HTMLInputElement>('#coin-search')!;
    input.value = 'ethereum';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(names()).toEqual(['Ethereum']);

    input.value = 'nada';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el().textContent).toContain('Nenhuma moeda encontrada');
  });

  it('sorts by column when clicking the header', async () => {
    await flushMarkets();
    headerButton('24h').click();
    await fixture.whenStable();
    expect(names()).toEqual(['Solana', 'Ethereum', 'Tether', 'Bitcoin']);
    expect(headerButton('24h').closest('th')?.getAttribute('aria-sort')).toBe('descending');

    headerButton('24h').click();
    await fixture.whenStable();
    expect(names()[0]).toBe('Bitcoin');

    headerButton('Moeda').click();
    await fixture.whenStable();
    expect(names()).toEqual(['Bitcoin', 'Ethereum', 'Solana', 'Tether']);
  });

  it('adds a coin to the watchlist from the star button', async () => {
    await flushMarkets();
    const star = el().querySelector<HTMLButtonElement>('button[aria-label="Adicionar Bitcoin à watchlist"]')!;
    star.click();
    await fixture.whenStable();
    expect(TestBed.inject(WatchlistService).has('bitcoin')).toBe(true);
    expect(el().querySelector('button[aria-label="Remover Bitcoin da watchlist"]')?.getAttribute('aria-pressed')).toBe('true');
  });
});
