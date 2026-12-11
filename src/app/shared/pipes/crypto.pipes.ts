import { Pipe, PipeTransform } from '@angular/core';
import { Currency } from '../../core/models/crypto.models';
import { formatAmount, formatCompact, formatPercent, formatPrice } from '../utils/format';

/** Preço em BRL/USD com casas decimais conforme a magnitude. */
@Pipe({ name: 'cryptoPrice' })
export class CryptoPricePipe implements PipeTransform {
  transform(value: number | null | undefined, currency: Currency = 'brl'): string {
    return formatPrice(value, currency);
  }
}

/** Valores grandes compactos (tri/bi/mi). */
@Pipe({ name: 'compactCurrency' })
export class CompactCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined, currency: Currency = 'brl'): string {
    return formatCompact(value, currency);
  }
}

/** Percentual com sinal (+/−). */
@Pipe({ name: 'signedPercent' })
export class SignedPercentPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatPercent(value);
  }
}

/** Quantidade de moedas. */
@Pipe({ name: 'coinAmount' })
export class CoinAmountPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatAmount(value);
  }
}
