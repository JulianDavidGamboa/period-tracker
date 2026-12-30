# Fase 5: vista de la pareja

Que la pareja vea la fase de ella, su mascota y cómo acompañarla.
Rama `feat/fase-5-vista-pareja` (sale de `main`). Entrega: `ask-on-risk`. Pruebas: `pnpm check`
(Jest) y `supabase/tests/run.sh` (Docker).

## Specs

- **S1 Estado:** "Hoy ella está en" + "Fase X". Línea "Día N de su periodo" / "Su periodo llega
  en N días" (solo si ella comparte días; si no, "Día N de su ciclo"), su ánimo y síntomas si
  los comparte.
- **S2 Mascota:** la de ella, con su ánimo si lo comparte o la cara de la fase si no, y el
  accesorio de la fase.
- **S3 Acompañar:** "Cómo puedes acompañarla": 3 recomendaciones de la fase (textos del
  prototipo) + "Contenido orientativo basado en guías generales de salud. No reemplaza la
  consulta médica."
- **S4 Actualización:** Supabase Realtime avisa al teléfono de él (docs/architecture.md).

Supuestos (no pedidos, revisables):

- La mascota de ella viaja dentro del estado cifrado.
- Si el estado no es de hoy, se muestra la fase con la fecha de la última actualización, sin
  días, ánimo ni síntomas.
- "Mimos de hoy" es la fase 6.

## Tasks

- [x] T1 (S1, S2) Dominio: estado con mascota, validación y lo que se muestra. Inline. RED→GREEN.
- [x] T2 (S4) Datos y migración de Realtime. Inline.
- [x] T3 (S1, S2, S3) Contenido y pantalla. Inline.

## Log

- L1 (2026-12-14): "Ya hice merge de los cabios, ahora sigue con la siguiente tarea"
- L2 (2026-12-14): `pnpm check` (75 pruebas) y `supabase/tests/run.sh` en verde. Falta aplicar la
  migración en Supabase y probar en dos teléfonos.
- L3 (2026-12-14): verificador independiente sin bloqueos; review nativo (riesgo, resiliencia,
  fiabilidad) aprobado sobre 01495da..e0ad9e9. Después se corrigieron dos avisos (65dde65, sin
  review nueva): dígitos ocultos mientras cargaba lo compartido y "Día null"; 77 pruebas. Queda
  sin prueba `useSharedStatus` (Realtime). Falta aplicar la migración y probar en dos teléfonos.
