# Luna: guía para trabajar en el repo

App móvil (Android primero, iOS después) para que ella lleve su ciclo menstrual y su pareja la
acompañe con recomendaciones fijas por fase. Un solo desarrollador (Julian). Todo el texto de la
app, los comentarios y la documentación van en **español**.

@AGENTS.md

## Lee esto antes de cambiar algo

- **Arquitectura:** [docs/architecture.md](docs/architecture.md). Stack, Supabase, modelo de
  datos, cifrado E2E, flujos y fases de desarrollo.
- **Diseño:** [docs/design.md](docs/design.md). Paletas, tipografía, mascotas y ánimos,
  pantallas y flujos (login, calendario, historial, registro, pareja, cuidados, temas).
- **Prototipo de referencia:** [docs/prototype/](docs/prototype/). Código fuente del prototipo
  interactivo con los textos, colores, reglas de fases y la lógica de cada pantalla.

Si el código y la documentación no coinciden, pregunta antes de elegir uno. Si se toma una
decisión nueva, actualiza el documento correspondiente en el mismo PR.

## Stack

Expo SDK 58 + React Native 0.88 + TypeScript estricto, Expo Router (rutas en `src/app/`),
TanStack Query, Zustand (persistido en AsyncStorage), Supabase (Postgres + RLS, Auth, Edge
Functions, Realtime) y EAS Build. Fuentes Quicksand y Nunito con `@expo-google-fonts`.
Alias `@/` = `src/`.

## Estructura

```
src/
  app/        Solo rutas de Expo Router. Grupos previstos: (auth)/, (ella)/, (pareja)/
  data/       ÚNICO acceso a Supabase + hooks de TanStack Query. Cifra antes de enviar.
  store/      Zustand: preferencias de UI (paleta, mascota). Nunca datos de salud.
  theme/      Paletas, tokens y useTheme().
  lib/        Utilidades compartidas.
  domain/     (por crear) Lógica pura: predicción de fases, recomendaciones, promedio de cuidados.
  crypto/     (por crear) Llaves, cifrado, frase de recuperación.
  content/    (por crear) Recomendaciones por fase en JSON.
  ui/         (por crear) Componentes compartidos y mascotas (react-native-svg).
```

## Reglas que no se rompen

1. **Supabase solo en `src/data/`.** ESLint bloquea `@supabase/supabase-js` fuera de ahí. Las
   pantallas usan hooks de `src/data`.
2. **Cifrado E2E.** Todo dato personal (nombre, edad, registros del ciclo, notas, peso,
   temperatura, relaciones, anticonceptivo) se cifra en el teléfono antes de salir. El servidor
   solo ve bloques cifrados, roles, llaves públicas, estado del vínculo y la calificación de
   1 a 5 de los cuidados. Las fechas de los registros van como HMAC, nunca en claro.
3. **Campos privados nunca se comparten con la pareja:** peso, temperatura basal, relaciones y
   anticonceptivo. La pareja solo lee el "estado compartido" que publica el teléfono de ella
   (fase siempre; días para el periodo, ánimo y síntomas solo si ella los activa).
4. **Sin IA.** La predicción es por reglas en TypeScript puro (`src/domain`) y las
   recomendaciones son contenido fijo en JSON (`src/content`).
5. **Notificaciones sin datos de salud** (p. ej. "Tienes un cuidado nuevo por revisar").
6. **Solo claves públicas en la app** (`EXPO_PUBLIC_*`). La `service_role` vive únicamente en
   las Edge Functions.
7. **Sin SDKs de analítica ni publicidad.**
8. `src/domain` y `src/crypto` llevan pruebas unitarias (Jest) desde el primer día.
9. No crear ni editar `android/` ni `ios/` a mano (CNG); configura en `app.json`.

## Convenciones

- Colores, fuentes, espacios y radios salen de `src/theme` (`useTheme()`); no escribas hex
  sueltos en las pantallas.
- Dependencias nuevas con `npx expo install <paquete>`.
- Antes de un PR: `npm run check` (tipos + lint + formato).
- Commits y PRs en español, sin atribución a herramientas de IA (sin trailers
  `Co-Authored-By` ni pies de "Generated with").

## Orden de trabajo (fases)

1. Base (en curso): proyecto, temas, mascotas, login con Google y código por correo.
2. Cifrado. 3. Registro de ella (registro diario, calendario, historial, predicción).
3. Vinculación (código y QR). 5. Vista de la pareja. 6. Cuidados. 7. Publicación.

Detalle de cada fase en [docs/architecture.md](docs/architecture.md#fases-de-desarrollo).
