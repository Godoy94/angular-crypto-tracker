import { periodChange, toAreaPath, toLinePath, toPoints, trendOf } from './chart';

describe('chart utils', () => {
  const box = { width: 100, height: 50, padding: 0 };

  it('maps values to SVG coordinates with inverted y', () => {
    const points = toPoints([0, 10], box);
    expect(points[0]).toEqual({ x: 0, y: 50 });
    expect(points[1]).toEqual({ x: 100, y: 0 });
  });

  it('centers a flat series', () => {
    expect(toPoints([5, 5, 5], box).every((p) => p.y === 25)).toBe(true);
  });

  it('handles empty and single-value series', () => {
    expect(toPoints([], box)).toEqual([]);
    expect(toPoints([3], box)).toEqual([{ x: 50, y: 25 }]);
  });

  it('builds line and area paths', () => {
    const points = [
      { x: 0, y: 10 },
      { x: 50, y: 20 },
    ];
    expect(toLinePath(points)).toBe('M0,10 L50,20');
    expect(toAreaPath(points, 40)).toBe('M0,10 L50,20 L50,40 L0,40 Z');
    expect(toAreaPath([], 40)).toBe('');
  });

  it('detects trend and period change', () => {
    expect(trendOf([1, 2])).toBe('up');
    expect(trendOf([2, 1])).toBe('down');
    expect(trendOf([2, 2])).toBe('flat');
    expect(periodChange([100, 150])).toBeCloseTo(50);
    expect(periodChange([100])).toBeNull();
  });
});
