# Luna

App para llevar el control del ciclo menstrual, con vinculación a la pareja por QR o código
y recomendaciones según la fase del ciclo (basadas en información establecida, sin IA).

> Estado: configuración inicial. Todavía no hay funcionalidades; solo la base del proyecto.

## Stack

- [Expo](https://docs.expo.dev) SDK 58 + React Native + TypeScript (modo estricto)
- [Expo Router](https://docs.expo.dev/router/introduction/) para la navegación (rutas en `src/app/`)
- [TanStack Query](https://tanstack.com/query) para datos del servidor
- [Zustand](https://zustand.docs.pmnd.rs) para estado local (persistido en AsyncStorage)
- [Supabase](https://supabase.com) como backend, aislado en `src/data/`
- [EAS Build](https://docs.expo.dev/build/introduction/) para compilar (Android primero)
- ESLint (`eslint-config-expo`) + Prettier

## Estructura

```
src/
  app/        Pantallas y layouts (Expo Router). Solo rutas aquí.
  data/       Único acceso al backend (cliente de Supabase, futuros repositorios y cifrado).
  store/      Estado local con Zustand (preferencias, nada de datos de salud).
  theme/      Tokens de diseño: 6 paletas pastel, tipografías, espacios y radios.
  lib/        Utilidades compartidas (cliente de TanStack Query).
assets/       Íconos y splash.
```

Regla: fuera de `src/data/` no se importa `@supabase/supabase-js` (ESLint lo bloquea).

## Requisitos

- Node.js 20 o superior y pnpm 12
- Un teléfono Android con [Expo Go](https://expo.dev/go), o un emulador de Android Studio
- Cuenta de Expo (gratis) para compilar con EAS

## Cómo correrlo

```bash
pnpm install
cp .env.example .env    # completa la URL y la clave publicable de Supabase
pnpm start               # abre Metro; escanea el QR con Expo Go o pulsa "a" para el emulador
```

Sin `.env` la app arranca igual, pero los botones de acceso quedan deshabilitados.

### Base de datos

Aplica en orden los archivos de `supabase/migrations/` desde el **SQL Editor** de tu proyecto.
Sin ellos, la app muestra "No pudimos revisar tus llaves" después de iniciar sesión.

Para probar las migraciones y las reglas RLS en un Postgres desechable (necesita Docker):

```bash
supabase/tests/run.sh
```

### Acceso (Supabase Auth)

En el panel de Supabase, dentro de Authentication:

1. **URL Configuration > Redirect URLs:** agrega `luna://auth/callback`.
2. **Email Templates:** en "Magic Link" y "Confirm signup" incluye `{{ .Token }}` para que el
   correo lleve el código y no solo un enlace.
3. **Providers > Google:** actívalo con el ID y el secreto de un cliente OAuth web de Google
   Cloud. El secreto se queda en Supabase, nunca en la app.

El acceso con Google necesita un _development build_; en Expo Go el enlace de regreso es otro.

## Scripts

| Comando          | Qué hace                                |
| ---------------- | --------------------------------------- |
| `pnpm start`     | Inicia el servidor de desarrollo        |
| `pnpm android`   | Inicia y abre en Android                |
| `pnpm typecheck` | Revisa tipos con TypeScript             |
| `pnpm lint`      | ESLint                                  |
| `pnpm lint:fix`  | ESLint con correcciones automáticas     |
| `pnpm format`    | Formatea con Prettier                   |
| `pnpm check`     | Tipos + lint + formato (antes de un PR) |

Para agregar dependencias de Expo usa `pnpm expo install <paquete>`, que elige versiones
compatibles con el SDK.

## Variables de entorno

| Variable                               | Dónde se obtiene         |
| -------------------------------------- | ------------------------ |
| `EXPO_PUBLIC_SUPABASE_URL`             | Supabase > botón Connect |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase > botón Connect |

Todo lo que empieza con `EXPO_PUBLIC_` queda dentro de la app, así que aquí solo van claves
públicas. La `service_role` key nunca va en el cliente. El archivo `.env` está en `.gitignore`.

## Compilar con EAS (Android)

```bash
pnpm dlx eas-cli@latest login
pnpm dlx eas-cli@latest init                         # vincula el proyecto a tu cuenta de Expo
pnpm dlx eas-cli@latest build -p android --profile preview      # APK para instalar en el teléfono
```

Perfiles en `eas.json`:

- `development`: development build (APK) para cuando se agreguen módulos nativos que Expo Go no trae.
- `preview`: APK interno para probar en teléfonos reales.
- `production`: App Bundle (`.aab`) para Google Play.

Las variables de Supabase para las compilaciones en la nube se cargan en EAS con
`pnpm dlx eas-cli@latest env:create` (entornos `development`, `preview` y `production`).

iOS queda para después; se puede compilar con EAS sin Mac cuando llegue el momento.

## Tema

Las paletas vienen del prototipo de diseño: Rosa nube (por defecto), Lavanda, Menta, Durazno,
Cielo y Limón. Cada una tiene `primary`, `deep` (textos y botones), `soft` y `bg`.
Úsalas con el hook `useTheme()` de `src/theme/useTheme.ts`. Tipografías: Quicksand (títulos)
y Nunito (texto).
