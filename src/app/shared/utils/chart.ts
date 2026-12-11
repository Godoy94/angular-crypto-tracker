export interface Point2D {
  x: number;
  y: number;
}

export interface ChartBox {
  width: number;
  height: number;
  padding: number;
}

/** Converte valores em coordenadas SVG (y invertido). Série constante fica no meio. */
export function toPoints(values: readonly number[], box: ChartBox): Point2D[] {
  if (values.length === 0) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const innerWidth = box.width - box.padding * 2;
  const innerHeight = box.height - box.padding * 2;
  return values.map((value, index) => ({
    x: box.padding + (values.length === 1 ? innerWidth / 2 : (index / (values.length - 1)) * innerWidth),
    y: span === 0 ? box.padding + innerHeight / 2 : box.padding + (1 - (value - min) / span) * innerHeight,
  }));
}

export function toLinePath(points: readonly Point2D[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${round(p.x)},${round(p.y)}`).join(' ');
}

/** Linha fechada até a base, para o preenchimento em degradê. */
export function toAreaPath(points: readonly Point2D[], height: number): string {
  if (points.length === 0) return '';
  const first = points[0];
  const last = points[points.length - 1];
  return `${toLinePath(points)} L${round(last.x)},${round(height)} L${round(first.x)},${round(height)} Z`;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

export type Trend = 'up' | 'down' | 'flat';

export function trendOf(values: readonly number[]): Trend {
  if (values.length < 2) return 'flat';
  const diff = values[values.length - 1] - values[0];
  return diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
}

/** Variação percentual entre o primeiro e o último valor. */
export function periodChange(values: readonly number[]): number | null {
  if (values.length < 2 || values[0] === 0) return null;
  return ((values[values.length - 1] - values[0]) / values[0]) * 100;
}
