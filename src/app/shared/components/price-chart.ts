import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { ChartPeriod, ChartPoint, Currency } from '../../core/models/crypto.models';
import { toAreaPath, toLinePath, toPoints } from '../utils/chart';
import { CryptoPricePipe } from '../pipes/crypto.pipes';
import { formatPrice } from '../utils/format';

const WIDTH = 800;
const HEIGHT = 320;
const PAD_X = 8;
const PAD_Y = 24;

let chartId = 0;

/** Gráfico de preço interativo (SVG) com tooltip ao passar o mouse/tocar. */
@Component({
  selector: 'app-price-chart',
  imports: [DatePipe, CryptoPricePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chart">
      @if (points().length > 1) {
        <svg
          [attr.viewBox]="'0 0 ' + W + ' ' + H"
          preserveAspectRatio="none"
          role="img"
          [attr.aria-label]="ariaLabel()"
          (pointermove)="onPointer($event)"
          (pointerleave)="hoverIndex.set(null)"
        >
          <defs>
            <linearGradient [id]="gradientId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" [attr.stop-color]="color()" stop-opacity="0.35" />
              <stop offset="100%" [attr.stop-color]="color()" stop-opacity="0" />
            </linearGradient>
          </defs>
          @for (line of gridLines(); track line) {
            <line [attr.x1]="0" [attr.x2]="W" [attr.y1]="line" [attr.y2]="line" class="grid" vector-effect="non-scaling-stroke" />
          }
          <path [attr.d]="areaPath()" [attr.fill]="'url(#' + gradientId + ')'" />
          <path [attr.d]="linePath()" fill="none" [attr.stroke]="color()" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
          @if (hover(); as h) {
            <line [attr.x1]="h.x" [attr.x2]="h.x" y1="0" [attr.y2]="H" class="cursor" vector-effect="non-scaling-stroke" />
            <circle [attr.cx]="h.x" [attr.cy]="h.y" r="5" [attr.fill]="color()" stroke="var(--bg)" stroke-width="2" vector-effect="non-scaling-stroke" />
          }
        </svg>

        <div class="axis axis--y" aria-hidden="true">
          <span>{{ max() | cryptoPrice: currency() }}</span>
          <span>{{ min() | cryptoPrice: currency() }}</span>
        </div>

        @if (hover(); as h) {
          <div class="tooltip" [style.left.%]="(h.x / W) * 100" [class.flip]="h.x > W * 0.7" role="status">
            <strong>{{ h.price | cryptoPrice: currency() }}</strong>
            <span>{{ h.time | date: tooltipDateFormat() }}</span>
          </div>
        }

        <div class="axis axis--x" aria-hidden="true">
          <span>{{ first().time | date: axisDateFormat() }}</span>
          <span>{{ last().time | date: axisDateFormat() }}</span>
        </div>
      } @else {
        <p class="muted empty">Sem dados de gráfico.</p>
      }
    </div>
  `,
  styles: `
    .chart {
      position: relative;
      padding-top: 0.5rem;
    }
    svg {
      display: block;
      width: 100%;
      height: clamp(220px, 40vw, 340px);
      touch-action: pan-y;
    }
    .grid {
      stroke: var(--border);
      stroke-dasharray: 4 6;
    }
    .cursor {
      stroke: var(--muted);
      stroke-dasharray: 3 4;
    }
    .axis {
      display: flex;
      justify-content: space-between;
      color: var(--muted);
      font-size: 0.78rem;
    }
    .axis--y {
      position: absolute;
      inset: 0.5rem 0.25rem 1.6rem auto;
      flex-direction: column;
      align-items: flex-end;
      pointer-events: none;
    }
    .tooltip {
      position: absolute;
      top: 0.5rem;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      gap: 0.1rem;
      padding: 0.4rem 0.7rem;
      border-radius: 10px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      font-size: 0.82rem;
      white-space: nowrap;
      pointer-events: none;
    }
    .tooltip span {
      color: var(--muted);
    }
    .empty {
      padding: 3rem 0;
      text-align: center;
    }
  `,
})
export class PriceChart {
  readonly data = input.required<readonly ChartPoint[]>();
  readonly currency = input<Currency>('brl');
  readonly period = input<ChartPeriod>('7');

  protected readonly W = WIDTH;
  protected readonly H = HEIGHT;
  protected readonly gradientId = `price-chart-gradient-${++chartId}`;
  protected readonly hoverIndex = signal<number | null>(null);

  private readonly values = computed(() => this.data().map((p) => p.price));
  protected readonly points = computed(() =>
    toPoints(this.values(), { width: WIDTH - PAD_X, height: HEIGHT, padding: PAD_Y }).map((p) => ({
      x: p.x + PAD_X / 2,
      y: p.y,
    })),
  );
  protected readonly linePath = computed(() => toLinePath(this.points()));
  protected readonly areaPath = computed(() => toAreaPath(this.points(), HEIGHT));
  protected readonly gridLines = computed(() => [0.25, 0.5, 0.75].map((f) => PAD_Y + f * (HEIGHT - PAD_Y * 2)));

  protected readonly min = computed(() => Math.min(...this.values()));
  protected readonly max = computed(() => Math.max(...this.values()));
  protected readonly first = computed(() => this.data()[0]);
  protected readonly last = computed(() => this.data()[this.data().length - 1]);

  protected readonly color = computed(() => {
    const values = this.values();
    return values.length > 1 && values[values.length - 1] < values[0] ? 'var(--red)' : 'var(--green)';
  });

  protected readonly hover = computed(() => {
    const index = this.hoverIndex();
    if (index === null) return null;
    const point = this.points()[index];
    const datum = this.data()[index];
    return point && datum ? { ...point, price: datum.price, time: datum.time } : null;
  });

  protected readonly axisDateFormat = computed(() => (this.period() === '1' ? 'HH:mm' : 'dd/MM'));
  protected readonly tooltipDateFormat = computed(() =>
    this.period() === '1' ? "HH:mm" : this.period() === '365' ? 'dd/MM/yyyy' : "dd/MM 'às' HH:mm",
  );

  protected readonly ariaLabel = computed(() => {
    const values = this.values();
    if (values.length < 2) return 'Gráfico de preço';
    return `Gráfico de preço de ${formatPrice(values[0], this.currency())} a ${formatPrice(values[values.length - 1], this.currency())}`;
  });

  protected onPointer(event: PointerEvent): void {
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    const count = this.data().length;
    const index = Math.round(ratio * (count - 1));
    this.hoverIndex.set(Math.min(Math.max(index, 0), count - 1));
  }
}
