# Fase 6: cuidados

La pareja registra lo que hizo, ella lo confirma y califica, y la mascota de él cambia de cara.
Rama `feat/fase-6-cuidados` (sale de `feat/fase-5-vista-pareja`). Entrega: `ask-on-risk`.
Pruebas: `pnpm check` (Jest) y `supabase/tests/run.sh` (Docker).

## Specs

- **S1 Enviar (él):** "Mimos de hoy" / "¿Qué hiciste por ella hoy?" (multiselección): "Le preparé
  algo rico", "Bolsa de agua caliente", "Masaje", "La escuché", "Plan tranquilo juntos", "Ayudé en
  casa", "Le llevé un detalle". Botón "Enviar para que ella confirme". Lista de enviados: "Por
  confirmar", "Confirmado" / "Calificado N/5", "No confirmado".
- **S2 Calificar (ella):** "Tu pareja dice que te cuidó" con cada cuidado, "¿Qué tal lo hizo?" de
  1 a 5 corazones o "No fue así". "Califica de 1 a 5 corazones. Tu nota cambia la carita de tu
  mascota en la app de tu pareja."
- **S3 Aviso (ella):** globito con el número pendiente en la pestaña Pareja y, en otra pestaña,
  banner "Tu pareja registró un cuidado" (o "Tu pareja registró N cuidados") que lleva allí.
- **S4 Cara (él):** promedio de los aceptados **de hoy** (L2): ≥4,5 amada, ≥3,5 feliz, ≥2,5
  tranquila, ≥1,5 sensible, <1,5 triste; con 2 o más aceptados, corazones. Sin calificaciones,
  su ánimo si lo comparte o la cara de la fase. "Ella te calificó con 4,5 de 5 en promedio. Ahora
  se siente muy querida." / "Esperando a que ella confirme tus cuidados." / "Registra lo que
  hiciste por ella. Cuando lo confirme, su mascota se sentirá mejor."
- **S5 Privacidad:** descripción cifrada con la llave de pareja; en claro solo estado,
  calificación y fecha. Él crea, solo ella califica, una sola vez.
- **S6 Push:** "Tienes un cuidado nuevo por revisar", sin datos de salud.

## Tasks

- [x] T1 (S1, S4) Dominio. Inline.
- [x] T2 (S4, S5) Migración, vista del promedio y pruebas RLS. Inline.
- [x] T3 (S1-S5) Datos y pantallas. Inline.
- [ ] T4 (S6) Push: aplazado; necesita development build y desplegar una Edge Function.

## Log

- L1 (2026-12-14): "Si, ya aparece solo, sigue con la siguiente fase"
- L2 (2026-12-14): a "¿de los cuidados de hoy o de todos?" respondió "Solo los de hoy".
- L3 (2026-12-14): T1-T3 con `pnpm check` (90 pruebas) y `supabase/tests/run.sh` en verde. Sin
  probar en teléfonos; falta aplicar la migración.
- L4 (2026-12-14): verificador: el largo de lo cifrado delataba el cuidado; corregido (fcdd7ce).
  Review nativo (riesgo, resiliencia, fiabilidad) aprobado, sin bloqueos. Avisos abiertos: un
  reintento tras perder la respuesta duplica cuidados; calificar uno de ayer no cambia nada en el
  teléfono de él; la base deja crear cuidados antes de confirmar el vínculo (la app no); sin
  pruebas de filtros ni de calificar; el estado compartido de la fase 5 tampoco rellena su largo.
