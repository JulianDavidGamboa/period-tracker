# Fase 1: Base

Objetivo: completar la fase 1 (temas, mascotas, login con Google y código por correo).
Rama: `feat/fase-1-base`. Entrega: `ask-on-risk`. Pruebas: no hay runner; `pnpm check` y export de Android.

## Specs

- S1. "7 mascotas" y "9 ánimos" con accesorios, en `react-native-svg`, con los paths del prototipo (`docs/design.md`).
- S2. Pantalla Estilo: "Elige tu color" (6 paletas) y "Elige tu mascota"; "Toda la app cambia contigo". El `ink` pasa a cada paleta.
- S3. Acceso: Bienvenida, Rol ("¿Cómo vas a usar Luna?"), Crear cuenta, Iniciar sesión, con textos del prototipo.
- S4. "Google + código por correo (sin contraseña)": "te enviamos un código" y pantalla para escribirlo.
- S5. Supabase solo en `src/data/`; las pantallas usan hooks.
- S6. Navegación: `(ella)/` con pestañas Inicio · Calendario · Registro · Pareja · Estilo (contenido provisional salvo Estilo) y `(pareja)/` provisional.

Supuestos (no pedidos por el usuario):

- El rol se guarda en `user_metadata` de Auth; la tabla `profiles` llega con las llaves (fase 2).
- El nombre no se pide todavía: es dato personal y debe ir cifrado (fase 2).

## Tasks

- T0. Migración a pnpm, commit aparte. Inline. `6388e2e`
- T1. Mascotas y paletas (S1). Inline. `ac23efd`
- T2. Capa de datos de autenticación (S4, S5). Inline. `174dbbe`
- T3. Pantallas de acceso y navegación (S3, S4, S6, S2). Inline. `6f65945`

## Log

- L1. Usuario (2026-12-12): "Inicia el desarrollo de la aplicacion"
- L2. T1-T3 escritas; `pnpm typecheck`, `pnpm lint` y export de Android pasan. Sin prueba en dispositivo.
- L3. Verificación independiente: corregidos canje del deep link, errores en español, rol pendiente y términos, hidratación, export de `getSupabase` y `signOut` local.
- L4. Pendiente: sin internet y con token vencido se muestra Bienvenida; Google guarda nombre, correo y foto en claro en Auth (decisión del usuario); parpadeo y pulso de la mascota; review nativa.
- L5. Review nativa de `174dbbe` (riesgo, resiliencia, fiabilidad): aprobada. Avisos no bloqueantes para después: mensaje "revisa tu internet" para cualquier error no listado; el canje fallido de Google queda en caché; sin pruebas; sesión sin internet.
