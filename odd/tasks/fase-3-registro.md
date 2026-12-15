# Fase 3: registro de ella

Objetivo: registro diario cifrado, calendario, historial y predicción. Rama `feat/fase-3-registro`,
entrega `ask-on-risk`, pruebas con `pnpm test`, cierre con `pnpm check`.

## Specs

- S1. Registro diario según `docs/design.md` ("Registro diario"): flujo, síntomas, ánimo, energía,
  peso, notas y "Más datos (opcional)" con "Estos datos son solo tuyos: nunca se comparten con tu
  pareja." Guardar muestra "¡Registro guardado!".
- S2. Cada registro va en un solo bloque cifrado en `cycle_entries`, identificado por el HMAC de
  la fecha. RLS: solo ella.
- S3. Predicción por reglas en `src/domain` (sin IA), con los rangos del diseño para 28 días:
  menstrual 1–5, folicular 6–12, ovulación 13–15, lútea 16–28, fértil 10–15, ovulación día 14.
- S4. Calendario y popup del día, según "Calendario e historial".
- S5. Historial de los últimos 6 ciclos, con "Ciclo promedio" y "Periodo promedio".
- S6. Inicio según "Inicio".
- S7. Los días pasados se pueden registrar y editar desde el calendario.

Supuestos para ciclos reales (no están en el diseño):

- Sin datos previos: ciclo de 28 días y periodo de 5.
- El manchado no inicia un periodo. Un sangrado 10 días o más después del anterior inicia otro.
- El ciclo promedio usa los últimos 6 ciclos completos de 15 a 60 días (fuera de eso, faltan
  registros).
- Ovulación = duración del ciclo − 14; fértil desde 4 días antes hasta 1 después.

## Tasks

- T1. Reglas de ciclo y predicción (S3, S5). Inline. Hecha (`4b5d226`, RED y GREEN).
- T2. Tabla, RLS y acceso cifrado (S2). Inline. Hecha (`8af3947`, RLS en rojo y en verde).
- T3. Pantalla de registro (S1, S7). Inline. Hecha.
- T4. Calendario e historial (S4, S5, S7). Inline. Hecha.
- T5. Inicio (S6). Inline. Hecha.

## Log

- L1. Usuario (2026-12-12): "Sigue con la siguiente fase"
- L2. Usuario, sobre agregar registro de días pasados: "Si"
- L3. Sin probar en teléfono ni contra Supabase. Falta aplicar la migración de registros.
- L4. Verificación independiente: 8 fallos, todos corregidos (`8017d00`, `32685cf`).
- L5. Review nativa de `main..32685cf`: aprobada. Avisos no bloqueantes: (a) guardar espera a
  recargar todo el historial; (b) los bloques ilegibles se omiten sin avisar; (c) la pestaña
  Registro puede quedar en ayer pasada la medianoche; (d) una cuenta de pareja puede abrir
  `log-day` por enlace; (e) sin pruebas de la capa de datos.
