import { Currency } from '../../core/models/crypto.models';

const SYMBOLS: Record<Currency, string> = { brl: 'R$', usd: 'US$' };
const LOCALES: Record<Currency, string> = { brl: 'pt-BR', usd: 'en-US' };

/**
 * Formata um preço de cripto: casas decimais conforme a magnitude (2 para valores grandes,
 * até 8 para frações de centavo).
 */
export function formatPrice(value: number | null | undefined, currency: Currency): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  let maxFractionDigits = 2;
  if (abs > 0 && abs < 0.0001) maxFractionDigits = 8;
  else if (abs > 0 && abs < 1) maxFractionDigits = 6;

  const formatted = new Intl.NumberFormat(LOCALES[currency], {
    minimumFractionDigits: 2,
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
  return `${SYMBOLS[currency]} ${formatted}`;
}

/** Formata valores grandes de forma compacta: R$ 5,47 tri / US$ 12,3 bi. */
export function formatCompact(value: number | null | undefined, currency: Currency): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  const units: [number, string][] = [
    [1e12, 'tri'],
    [1e9, 'bi'],
    [1e6, 'mi'],
  ];
  for (const [size, label] of units) {
    if (abs >= size) {
      const n = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value / size);
      return `${SYMBOLS[currency]} ${n} ${label}`;
    }
  }
  return formatPrice(value, currency);
}

/** Formata uma quantidade de moedas (sem símbolo de moeda). */
export function formatAmount(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const digits = Math.abs(value) >= 1000 ? 0 : Math.abs(value) >= 1 ? 4 : 8;
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: digits }).format(value);
}

/** Formata percentual com sinal: +2,35% / −1,20%. */
export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const n = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(value));
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${n}%`;
}

export function currencyLabel(currency: Currency): string {
  return currency.toUpperCase();
}
