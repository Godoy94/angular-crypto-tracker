import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { UpperCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { combineLatest, of, switchMap } from 'rxjs';
import { ChartPeriod, Currency } from '../../core/models/crypto.models';
import { CoinChartService, ChartResult } from '../../core/services/coin-chart.service';
import { CurrencyService } from '../../core/services/currency.service';
import { MarketService } from '../../core/services/market.service';
import { CoinIcon } from '../../shared/components/coin-icon';
import { PriceChart } from '../../shared/components/price-chart';
import { WatchStar } from '../../shared/components/watch-star';
import {
  CoinAmountPipe,
  CompactCurrencyPipe,
  CryptoPricePipe,
  SignedPercentPipe,
} from '../../shared/pipes/crypto.pipes';
import { periodChange } from '../../shared/utils/chart';

export const PERIODS: { value: ChartPeriod; label: string }[] = [
  { value: '1', label: '1D' },
  { value: '7', label: '7D' },
  { value: '30', label: '30D' },
  { value: '365', label: '1A' },
];

const PERIOD_NAMES: Record<ChartPeriod, string> = {
  '1': '24 horas',
  '7': '7 dias',
  '30': '30 dias',
  '365': '1 ano',
};

@Component({
  selector: 'app-coin-detail',
  imports: [UpperCasePipe, RouterLink, CoinIcon, PriceChart, WatchStar, CoinAmountPipe, CryptoPricePipe, CompactCurrencyPipe, SignedPercentPipe],
  templateUrl: './coin-detail.html',
  styleUrl: './coin-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoinDetail {
  /** Vem do parâmetro de rota `:id` (withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly market = inject(MarketService);
  protected readonly currency = inject(CurrencyService).currency;
  private readonly charts = inject(CoinChartService);

  protected readonly periods = PERIODS;
  protected readonly period = signal<ChartPeriod>('7');
  protected readonly periodName = computed(() => PERIOD_NAMES[this.period()]);

  protected readonly coin = computed(() => this.market.findCoin(this.id()));
  protected readonly notFound = computed(() => !this.market.loading() && !this.coin());

  private readonly chartResult = toSignal<ChartResult | null>(
    combineLatest([toObservable(this.id), toObservable(this.currency), toObservable(this.period)]).pipe(
      switchMap(([id, currency, period]: [string, Currency, ChartPeriod]) =>
        id ? this.charts.load(id, currency, period) : of(null),
      ),
    ),
    { initialValue: null },
  );

  protected readonly chartLoading = computed(() => this.chartResult() === null);
  protected readonly chart = computed(() => this.chartResult()?.points ?? []);
  protected readonly chartSource = computed(() => this.chartResult()?.source ?? 'live');

  protected readonly chartChange = computed(() => periodChange(this.chart().map((p) => p.price)));
  protected readonly chartHigh = computed(() => {
    const prices = this.chart().map((p) => p.price);
    return prices.length ? Math.max(...prices) : null;
  });
  protected readonly chartLow = computed(() => {
    const prices = this.chart().map((p) => p.price);
    return prices.length ? Math.min(...prices) : null;
  });

  protected selectPeriod(period: ChartPeriod): void {
    this.period.set(period);
  }
}
