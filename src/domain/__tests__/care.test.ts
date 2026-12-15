import { careSummary, parseCare } from '../care';

const ratedAt = '2026-12-14T15:00:00+00:00';

test.each([
  [5, 'amada', 'muy querida'],
  [4.5, 'amada', 'muy querida'],
  [4.4, 'feliz', 'feliz'],
  [3.5, 'feliz', 'feliz'],
  [2.5, 'tranquila', 'tranquila'],
  [1.5, 'sensible', 'sensible'],
  [1.4, 'triste', 'triste'],
])('con promedio %s la mascota está %s', (average, mood, word) => {
  const summary = careSummary({ average, accepted: 1, ratedAt }, false);
  expect(summary.mood).toBe(mood);
  expect(summary.message).toContain(`Ahora se siente ${word}.`);
});

test('el promedio se muestra con coma y llena los corazones', () => {
  const summary = careSummary({ average: 4.5, accepted: 2, ratedAt }, true);
  expect(summary.message).toBe(
    'Ella te calificó con 4,5 de 5 en promedio. Ahora se siente muy querida.',
  );
  expect(summary.hearts).toBe(5);
  expect(summary.accessory).toBe('corazones');
  expect(careSummary({ average: 4, accepted: 1, ratedAt }, false).accessory).toBeUndefined();
});

test('la cara corresponde al promedio que se muestra', () => {
  const summary = careSummary({ average: 49 / 11, accepted: 11, ratedAt }, false);
  expect(summary.message).toContain('4,5 de 5');
  expect(summary.mood).toBe('amada');
  expect(summary.hearts).toBe(5);
});

test('sin calificaciones no cambia la cara', () => {
  expect(careSummary(null, true)).toEqual({
    hearts: 0,
    message: 'Esperando a que ella confirme tus cuidados.',
  });
  expect(careSummary(null, false).message).toBe(
    'Registra lo que hiciste por ella. Cuando lo confirme, su mascota se sentirá mejor.',
  );
});

test('un cuidado desconocido se descarta', () => {
  expect(parseCare({ care: 'masaje' })).toBe('masaje');
  expect(parseCare({ care: 'otro' })).toBeNull();
  expect(parseCare(null)).toBeNull();
});

test('gana lo más reciente entre su ánimo y la calificación', () => {
  const rating = { average: 5, accepted: 2, ratedAt };
  // Calificó después de registrar el ánimo.
  expect(careSummary(rating, false, '2026-12-14T09:00:00.000Z').mood).toBe('amada');

  // Registró un ánimo después: manda el ánimo, sin corazones ni "se siente".
  const after = careSummary(rating, false, '2026-12-16T09:00:00.000Z');
  expect(after.mood).toBeUndefined();
  expect(after.accessory).toBeUndefined();
  expect(after.hearts).toBe(5);
  expect(after.message).toBe('Ella te calificó con 5 de 5 en promedio.');
});
