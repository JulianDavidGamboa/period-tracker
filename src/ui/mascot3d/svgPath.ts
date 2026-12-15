export type Point = [number, number];
export type Stroke = { points: Point[]; closed: boolean };

const STEPS = 12;

/**
 * Lee el subconjunto de SVG que usan las mascotas (M, L, l, H, V, Q, C, a, Z) y lo convierte en
 * listas de puntos. Los arcos solo se admiten con extremos a la misma altura.
 */
export function parsePath(path: string): Stroke[] {
  const tokens = path.match(/[a-zA-Z]|-?\d*\.?\d+/g) ?? [];
  const strokes: Stroke[] = [];
  let index = 0;
  let command = '';
  let last: Point = [0, 0];

  const num = () => Number(tokens[index++]);
  const point = (): Point => [num(), num()];
  const add = (next: Point) => {
    strokes.at(-1)?.points.push(next);
    last = next;
  };
  const curve = (at: (t: number) => Point) => {
    for (let step = 1; step <= STEPS; step++) add(at(step / STEPS));
  };

  while (index < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[index]!)) command = tokens[index++]!;

    if (command === 'M') {
      last = point();
      strokes.push({ points: [last], closed: false });
      command = 'L';
    } else if (command === 'L') add(point());
    else if (command === 'l') add([last[0] + num(), last[1] + num()]);
    else if (command === 'H') add([num(), last[1]]);
    else if (command === 'V') add([last[0], num()]);
    else if (command === 'Q') {
      const [from, control, to] = [last, point(), point()];
      curve((t) => mix(mix(from, control, t), mix(control, to, t), t));
    } else if (command === 'C') {
      const [from, c1, c2, to] = [last, point(), point(), point()];
      curve((t) => {
        const middle = mix(c1, c2, t);
        return mix(mix(mix(from, c1, t), middle, t), mix(middle, mix(c2, to, t), t), t);
      });
    } else if (command === 'a') {
      const rx = num();
      const ry = num();
      index += 3; // rotación y banderas
      const [dx, dy] = [num(), num()];
      if (dy !== 0) throw new Error(`Arco no admitido: ${path}`);
      const from = last;
      const side = Math.sign(dx);
      curve((t) => [
        from[0] + dx / 2 - side * rx * Math.cos(Math.PI * t),
        from[1] + side * ry * Math.sin(Math.PI * t),
      ]);
    } else if (command === 'Z' || command === 'z') {
      const stroke = strokes.at(-1);
      if (stroke) stroke.closed = true;
    } else throw new Error(`Comando no admitido: ${command}`);
  }
  return strokes;
}

function mix(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
