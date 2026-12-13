import {
  addDays,
  buildModel,
  dayInfo,
  daysToFertile,
  daysToNextPeriod,
  topSymptom,
  type FlowDay,
} from '../cycle';

/** Días seguidos de sangrado desde `start`. */
const period = (start: string, length = 5): FlowDay[] =>
  Array.from({ length }, (_, i) => ({ date: addDays(start, i), flow: 'medio' }));

describe('buildModel', () => {
  it('sin sangrado registrado no hay modelo', () => {
    expect(buildModel([])).toBeNull();
    expect(buildModel([{ date: '2026-12-01', flow: 'manchado' }])).toBeNull();
  });

  it('con un solo periodo usa 28 días de ciclo y 5 de periodo', () => {
    const model = buildModel(period('2026-12-01', 2))!;
    expect(model).toMatchObject({ cycleLength: 28, periodLength: 5, lastStart: '2026-12-01' });
  });

  it('promedia los ciclos y periodos completos', () => {
    const model = buildModel([
      ...period('2026-09-01', 4),
      ...period('2026-10-01', 6),
      ...period('2026-11-02', 5),
    ])!;
    expect(model.cycleLength).toBe(31);
    expect(model.periodLength).toBe(5);
    expect(model.cycles.map((c) => c.length)).toEqual([30, 32, null]);
  });

  it('un día suelto sin registrar no parte el periodo en dos', () => {
    const model = buildModel([...period('2026-12-01', 2), ...period('2026-12-04', 2)])!;
    expect(model.cycles).toHaveLength(1);
    expect(model.cycles[0]?.periodLength).toBe(5);
  });

  it('ignora en el promedio los huecos donde faltan registros', () => {
    const model = buildModel([
      ...period('2026-06-01'),
      ...period('2026-10-01'),
      ...period('2026-10-31'),
    ])!;
    expect(model.cycleLength).toBe(30);
  });

  it('usa solo los últimos 6 ciclos', () => {
    const starts = ['2026-01-01'];
    for (const length of [40, 28, 28, 28, 28, 28, 28]) starts.push(addDays(starts.at(-1)!, length));
    expect(buildModel(starts.flatMap((s) => period(s)))!.cycleLength).toBe(28);
  });
});

describe('dayInfo', () => {
  const model = buildModel(period('2026-12-01'))!;
  const info = (cycleDay: number) =>
    dayInfo(model, addDays('2026-12-01', cycleDay - 1), '2026-12-03');

  it('sigue los rangos del diseño para 28 días', () => {
    const phases = [1, 5, 6, 12, 13, 15, 16, 28].map((d) => info(d).phase);
    expect(phases).toEqual([
      'menstrual',
      'menstrual',
      'folicular',
      'folicular',
      'ovulacion',
      'ovulacion',
      'lutea',
      'lutea',
    ]);
    expect([9, 10, 15, 16].map((d) => info(d).fertile)).toEqual([false, true, true, false]);
    expect([13, 14].map((d) => info(d).ovulation)).toEqual([false, true]);
  });

  it('distingue el periodo registrado del previsto', () => {
    expect(info(2).period).toBe('registered');
    expect(info(29).period).toBe('predicted');
    expect(info(29).cycleDay).toBe(1);
    expect(info(7).period).toBeNull();
  });

  it('no inventa nada antes del primer registro', () => {
    expect(dayInfo(model, '2026-11-20', '2026-12-03')).toEqual({
      cycleDay: null,
      phase: null,
      period: null,
      fertile: false,
      ovulation: false,
    });
  });

  it('con el periodo atrasado sigue contando días y no lo pinta en el pasado', () => {
    const late = dayInfo(model, '2026-12-31', '2027-01-02');
    expect(late).toMatchObject({ cycleDay: 31, phase: 'lutea', period: null });
    expect(dayInfo(model, '2027-01-02', '2027-01-02').period).toBe('predicted');
  });
});

describe('cuentas para Inicio', () => {
  const model = buildModel(period('2026-12-01'))!;

  it('dice cuántos días faltan para el periodo, en negativo si va atrasado', () => {
    expect(daysToNextPeriod(model, '2026-12-03')).toBe(26);
    expect(daysToNextPeriod(model, '2026-12-31')).toBe(-2);
  });

  it('dice cuándo empieza la ventana fértil, o 0 si es hoy', () => {
    expect(daysToFertile(model, '2026-12-03')).toBe(7);
    expect(daysToFertile(model, '2026-12-12')).toBe(0);
    expect(daysToFertile(model, '2026-12-20')).toBe(18);
  });
});

describe('topSymptom', () => {
  it('da el síntoma más repetido entre dos fechas', () => {
    const days = [
      { date: '2026-12-01', symptoms: ['colicos', 'antojos'] },
      { date: '2026-12-02', symptoms: ['colicos'] },
      { date: '2027-01-01', symptoms: ['antojos', 'antojos'] },
    ];
    expect(topSymptom(days, '2026-12-01', '2026-12-31')).toBe('colicos');
    expect(topSymptom(days, '2026-11-01', '2026-11-30')).toBeNull();
  });
});

describe('periodo atrasado y días sin anotar', () => {
  it('hoy sigue contando el atraso, no salta al día 1', () => {
    const model = buildModel(period('2026-11-01'))!;
    expect(dayInfo(model, '2026-12-10', '2026-12-10')).toMatchObject({
      cycleDay: 40,
      phase: 'lutea',
      period: 'predicted',
      fertile: false,
    });
    expect(dayInfo(model, '2026-12-11', '2026-12-10')).toMatchObject({
      cycleDay: 2,
      period: 'predicted',
    });
  });

  it('solo da por registrados los días anotados', () => {
    const model = buildModel([{ date: '2026-12-01', flow: 'medio' }])!;
    expect(dayInfo(model, '2026-12-01', '2026-12-04').period).toBe('registered');
    expect(dayInfo(model, '2026-12-02', '2026-12-04')).toMatchObject({
      phase: 'menstrual',
      period: null,
    });
    expect(dayInfo(model, '2026-12-05', '2026-12-04').period).toBe('predicted');
  });
});
