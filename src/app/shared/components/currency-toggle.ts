import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CURRENCIES, Currency } from '../../core/models/crypto.models';
import { CurrencyService } from '../../core/services/currency.service';

/** Alterna a moeda de cotação entre BRL e USD. */
@Component({
  selector: 'app-currency-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="segmented" role="group" aria-label="Moeda de cotação">
      @for (currency of currencies; track currency) {
        <button
          type="button"
          [attr.aria-pressed]="current() === currency"
          (click)="select(currency)"
        >
          {{ currency.toUpperCase() }}
        </button>
      }
    </div>
  `,
})
export class CurrencyToggle {
  private readonly service = inject(CurrencyService);
  protected readonly currencies = CURRENCIES;
  protected readonly current = this.service.currency;

  protected select(currency: Currency): void {
    this.service.set(currency);
  }
}
