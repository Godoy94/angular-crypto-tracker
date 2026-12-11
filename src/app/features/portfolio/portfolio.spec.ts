import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { COINGECKO_BASE_URL } from '../../core/services/coingecko-api.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { MARKET_BRL } from '../../testing/fixtures';
import { flushAsync } from '../../testing/flush';
import { Portfolio } from './portfolio';

describe('Portfolio page', () => {
  let fixture: ComponentFixture<Portfolio>;
  let http: HttpTestingController;
  const el = () => fixture.nativeElement as HTMLElement;
  const text = (selector: string) => el().querySelector(selector)?.textContent?.replace(/\s/g, ' ').trim();

  function setInput(selector: string, value: string): void {
    const input = el().querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Portfolio);
    await fixture.whenStable();
    await flushAsync();
    http.match((r) => r.url === `${COINGECKO_BASE_URL}/coins/markets`).forEach((r) => r.flush(MARKET_BRL));
    await fixture.whenStable();
  });

  it('starts empty', () => {
    expect(el().textContent).toContain('Nenhuma posição ainda');
    expect(text('[data-testid="total-value"]')).toBe('R$ 0,00');
  });

  it('validates the form', async () => {
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el().textContent).toContain('Selecione uma moeda.');
    expect(el().textContent).toContain('Informe uma quantidade maior que zero.');
    expect(TestBed.inject(PortfolioService).count()).toBe(0);
  });

  it('adds a holding and shows total value and P&L', async () => {
    const select = el().querySelector<HTMLSelectElement>('#pf-coin')!;
    select.value = 'ethereum';
    select.dispatchEvent(new Event('change'));
    setInput('#pf-amount', '2');
    setInput('#pf-price', '6000');
    el().querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(TestBed.inject(PortfolioService).count()).toBe(1);
    expect(el().textContent).toContain('Ethereum adicionado à carteira.');
    // 2 ETH × R$ 10.000 = 20.000; investido 2 × 6.000 = 12.000; lucro 8.000 (+66,67%)
    expect(text('[data-testid="total-value"]')).toBe('R$ 20.000,00');
    expect(text('[data-testid="invested"]')).toBe('R$ 12.000,00');
    expect(text('[data-testid="profit"]')).toBe('R$ 8.000,00 (+66,67%)');
    expect(el().querySelector('[data-testid="profit"]')?.classList.contains('up')).toBe(true);
  });

  it('fills the buy price with the current quote', async () => {
    const select = el().querySelector<HTMLSelectElement>('#pf-coin')!;
    select.value = 'bitcoin';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(el().querySelector<HTMLInputElement>('#pf-price')!.value).toBe('300000');
  });

  it('removes a holding', async () => {
    TestBed.inject(PortfolioService).add({ coinId: 'bitcoin', amount: 1, buyPrice: 400_000, currency: 'brl', date: '2026-01-01' });
    await fixture.whenStable();
    expect(text('[data-testid="profit"]')).toContain('R$ -100.000,00');

    el().querySelector<HTMLButtonElement>('button[aria-label="Remover Bitcoin da carteira"]')!.click();
    await fixture.whenStable();
    expect(el().textContent).toContain('Nenhuma posição ainda');
  });
});
