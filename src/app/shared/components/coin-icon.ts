import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

/** Ícone da moeda; se a imagem falhar, mostra as iniciais do símbolo. */
@Component({
  selector: 'app-coin-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (src() && !failed()) {
      <img [src]="src()" alt="" loading="lazy" [width]="size()" [height]="size()" (error)="failed.set(true)" />
    } @else {
      <span class="fallback" [style.width.px]="size()" [style.height.px]="size()" aria-hidden="true">{{ initials() }}</span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }
    img {
      border-radius: 50%;
      display: block;
    }
    .fallback {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: var(--primary-soft);
      color: var(--primary-strong);
      font-weight: 700;
      font-size: 0.7rem;
      text-transform: uppercase;
    }
  `,
})
export class CoinIcon {
  readonly src = input<string>('');
  readonly symbol = input<string>('');
  readonly size = input(28);

  protected readonly failed = signal(false);
  protected readonly initials = computed(() => this.symbol().slice(0, 3));
}
