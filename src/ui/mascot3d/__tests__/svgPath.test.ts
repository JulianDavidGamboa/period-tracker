import { accessoryPaths, dropPaths, faces, kindPaths } from '../../mascot/data';
import { parsePath } from '../svgPath';

describe('parsePath', () => {
  it('separa los trazos en cada M y marca los cerrados con Z', () => {
    const strokes = parsePath('M0 0 L10 0 M20 0 H30 L30 10 Z');
    expect(strokes).toHaveLength(2);
    expect(strokes[0]).toEqual({
      closed: false,
      points: [
        [0, 0],
        [10, 0],
      ],
    });
    expect(strokes[1]?.closed).toBe(true);
    expect(strokes[1]?.points.at(-1)).toEqual([30, 10]);
  });

  it('recorre las curvas hasta su punto final', () => {
    const [quad] = parsePath('M0 0 Q10 20 20 0');
    expect(quad?.points.at(-1)).toEqual([20, 0]);
    expect(Math.max(...(quad?.points ?? []).map((p) => p[1]))).toBeCloseTo(10);
    const [cubic] = parsePath('M0 0 C0 10 10 10 10 0');
    expect(cubic?.points.at(-1)).toEqual([10, 0]);
  });

  it('entiende líneas relativas y los dos arcos que forman un ojo redondo', () => {
    expect(parsePath('M30 60 l0 4')[0]?.points).toEqual([
      [30, 60],
      [30, 64],
    ]);
    const [eye] = parsePath('M41.5 66 a4.5 5.5 0 1 0 9 0 a4.5 5.5 0 1 0 -9 0');
    const xs = eye!.points.map((p) => p[0]);
    const ys = eye!.points.map((p) => p[1]);
    expect([Math.min(...xs), Math.max(...xs)].map(Math.round)).toEqual([42, 51]);
    expect(Math.min(...ys)).toBeCloseTo(60.5);
    expect(Math.max(...ys)).toBeCloseTo(71.5);
  });

  it('entiende líneas verticales, como el cuello de la bolsa', () => {
    expect(parsePath('M88 87 H98 V93 H88 Z')[0]).toEqual({
      closed: true,
      points: [
        [88, 87],
        [98, 87],
        [98, 93],
        [88, 93],
      ],
    });
  });

  it('lee sin fallar todos los trazos de las mascotas', () => {
    const paths = [
      ...Object.values(faces).flatMap((f) => [f.eyes, f.mouth, ...(f.brows ? [f.brows] : [])]),
      ...Object.values(dropPaths),
      ...Object.values(accessoryPaths),
      ...Object.values(kindPaths),
    ];
    for (const path of paths) {
      const points = parsePath(path).flatMap((stroke) => stroke.points.flat());
      expect(points.length).toBeGreaterThan(0);
      expect(points.every(Number.isFinite)).toBe(true);
    }
  });
});
