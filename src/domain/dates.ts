/** Fechas en texto AAAA-MM-DD y meses en AAAA-MM, escritas en español. */
import { addDays } from './cycle';

const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const months = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const pad = (value: number) => String(value).padStart(2, '0');
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const monthName = (date: string) => months[utc(date).getUTCMonth()]!;

/** AAAA-MM-DD de un día que existe. */
export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = utc(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const todayIso = (now: Date) =>
  `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

export const longDate = (date: string) =>
  `${days[utc(date).getUTCDay()]} ${utc(date).getUTCDate()} de ${monthName(date)}`;

export const shortDate = (date: string) =>
  `${utc(date).getUTCDate()} ${monthName(date).slice(0, 3)}`;

export const monthTitle = (month: string) => {
  const name = monthName(`${month}-01`);
  return `${name[0]!.toUpperCase()}${name.slice(1)} ${month.slice(0, 4)}`;
};

export function addMonths(month: string, count: number): string {
  const date = utc(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
}

/** Celdas del mes, de lunes a domingo; null en los huecos. */
export function monthGrid(month: string): (string | null)[] {
  const first = `${month}-01`;
  const blanks = (utc(first).getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: blanks }, () => null);
  for (let date = first; date.startsWith(month); date = addDays(date, 1)) cells.push(date);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
