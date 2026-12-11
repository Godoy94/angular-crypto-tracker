import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CurrencyService } from '../../core/services/currency.service';
import { MarketService } from '../../core/services/market.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { PortfolioService } from '../../core/services/portfolio.service';
import { CoinIcon } from '../../shared/components/coin-icon';
import { CoinAmountPipe, CryptoPricePipe, SignedPercentPipe } from '../../shared/pipes/crypto.pipes';
import { deriveUsdToBrlRate, summarizePortfolio, valueHoldings } from '../../shared/utils/portfolio';

function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Component({
  selector: 'app-portfolio',
  imports: [ReactiveFormsModule, RouterLink, CoinIcon, CoinAmountPipe, CryptoPricePipe, SignedPercentPipe],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Portfolio {
  /** Query param `?moeda=` para pré-selecionar a moeda no formulário. */
  readonly moeda = input<string>();

  protected readonly market = inject(MarketService);
  protected readonly portfolio = inject(PortfolioService);
  protected readonly currency = inject(CurrencyService).currency;
  private readonly mock = inject(MockDataService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly form = this.fb.group({
    coinId: ['', Validators.required],
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.00000001)]),
    buyPrice: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    date: [today()],
  });

  protected readonly message = signal<string | null>(null);
  protected readonly today = today();

  protected readonly coins = computed(() =>
    [...this.market.coins()].sort((a, b) => (a.market_cap_rank ?? 999) - (b.market_cap_rank ?? 999)),
  );

  private readonly usdToBrl = computed(() =>
    deriveUsdToBrlRate(this.currency() === 'brl' ? this.market.coins() : [], this.mock.getMarkets('brl')),
  );

  protected readonly valuations = computed(() =>
    valueHoldings(this.portfolio.holdings(), this.market.coins(), this.currency(), this.usdToBrl()),
  );

  protected readonly summary = computed(() => summarizePortfolio(this.valuations()));

  constructor() {
    // pré-seleciona a moeda vinda da página de detalhes
    effect(() => {
      const id = this.moeda();
      if (id && this.market.coins().some((coin) => coin.id === id) && !this.form.controls.coinId.value) {
        this.form.controls.coinId.setValue(id);
        this.useCurrentPrice();
      }
    });
  }

  protected onCoinChange(): void {
    this.useCurrentPrice();
  }

  /** Preenche o preço de compra com a cotação atual. */
  protected useCurrentPrice(): void {
    const coin = this.market.findCoin(this.form.controls.coinId.value);
    if (coin?.current_price != null) {
      this.form.controls.buyPrice.setValue(Number(coin.current_price.toPrecision(8)));
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { coinId, amount, buyPrice, date } = this.form.getRawValue();
    this.portfolio.add({
      coinId,
      amount: amount ?? 0,
      buyPrice: buyPrice ?? 0,
      currency: this.currency(),
      date: date || today(),
    });
    this.message.set(`${this.market.findCoin(coinId)?.name ?? coinId} adicionado à carteira.`);
    this.form.reset({ coinId: '', amount: null, buyPrice: null, date: today() });
  }

  protected remove(id: string): void {
    this.portfolio.remove(id);
    this.message.set('Posição removida.');
  }

  protected clearAll(): void {
    this.portfolio.clear();
    this.message.set('Carteira limpa.');
  }
}
