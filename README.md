<p align="center">
  <img src="docs/images/banner.svg" alt="Luna y sus siete mascotas" width="100%">
</p>

# Luna

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React_Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=white)
![TypeScript estricto](https://img.shields.io/badge/TypeScript-estricto-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_RLS-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![three.js](https://img.shields.io/badge/three.js-mascotas_3D-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-pruebas-C21325?style=for-the-badge&logo=jest&logoColor=white)
![pnpm 12](https://img.shields.io/badge/pnpm-12-F69220?style=for-the-badge&logo=pnpm&logoColor=white)
![Android primero](https://img.shields.io/badge/Android-primero-3DDC84?style=for-the-badge&logo=android&logoColor=white)

App para llevar el control del ciclo menstrual y acompañarlo en pareja: ella registra su ciclo y su
pareja recibe recomendaciones según la fase, basadas en información establecida y sin IA.

> **Estado:** en desarrollo. Las fases 1 (base) y 2 (cifrado) están en `main`; la siguiente es el
> registro diario, el calendario y la predicción.

## Qué hace hoy

- Inicio de sesión con código por correo o con Google, y elección de rol (ella o pareja).
- Frase de recuperación de 12 palabras, respaldo cifrado de la llave y recuperación en otro
  teléfono.
- 7 mascotas, en 3D en las pantallas principales: respiran, parpadean, saltan al tocarlas y giran.
- 6 paletas pastel y barra de navegación flotante.

## Privacidad

El diseño es de cifrado de extremo a extremo: los datos del ciclo se cifran en el teléfono antes de
salir y el servidor solo guarda bloques cifrados. La parte de llaves y cifrado ya está hecha; los
registros llegan en la fase 3. No hay SDKs de analítica ni publicidad. El detalle está en
[docs/architecture.md](docs/architecture.md).

## Hoja de ruta

| Fase | Qué incluye                                        | Estado    |
| ---- | -------------------------------------------------- | --------- |
| 1    | Base: temas, mascotas e inicio de sesión           | Lista     |
| 2    | Cifrado y frase de recuperación                    | Lista     |
| 3    | Registro diario, calendario, historial, predicción | Siguiente |
| 4    | Vinculación con la pareja por código y QR          | Pendiente |
| 5    | Vista de la pareja                                 | Pendiente |
| 6    | Cuidados y notificaciones                          | Pendiente |
| 7    | Publicación                                        | Pendiente |

## Paletas

<p align="center">
  <img src="docs/images/paletas.svg" alt="Las seis paletas: Rosa nube, Lavanda, Menta, Durazno, Cielo y Limón" width="100%">
</p>

## Stack

- [Expo](https://docs.expo.dev) SDK 58 + React Native + TypeScript (modo estricto)
- [Expo Router](https://docs.expo.dev/router/introduction/) para la navegación (rutas en `src/app/`)
- [TanStack Query](https://tanstack.com/query) para datos del servidor
- [Zustand](https://zustand.docs.pmnd.rs) para estado local (persistido en AsyncStorage)
- [Supabase](https://supabase.com) como backend, aislado en `src/data/`
- [three.js](https://threejs.org) con React Three Fiber y `expo-gl` para las mascotas 3D
- [noble](https://paulmillr.com/noble/) y BIP39 para el cifrado; Jest para las pruebas
- [EAS Build](https://docs.expo.dev/build/introduction/) para compilar (Android primero)
- ESLint (`eslint-config-expo`) + Prettier

## Estructura

```
src/
  app/        Pantallas y layouts (Expo Router). Solo rutas aquí.
  data/       Único acceso al backend (Supabase y hooks de TanStack Query).
  domain/     Lógica pura, con pruebas.
  crypto/     Llaves, cifrado y frase de recuperación, con pruebas.
  store/      Estado local con Zustand (preferencias, nada de datos de salud).
  theme/      Tokens de diseño: paletas, tipografías, espacios y radios.
  ui/         Componentes compartidos y mascotas (planas y 3D).
  lib/        Utilidades compartidas.
supabase/     Migraciones y pruebas de RLS.
docs/         Arquitectura, diseño, prototipo e imágenes.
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

| Comando          | Qué hace                            |
| ---------------- | ----------------------------------- |
| `pnpm start`     | Inicia el servidor de desarrollo    |
| `pnpm android`   | Inicia y abre en Android            |
| `pnpm typecheck` | Revisa tipos con TypeScript         |
| `pnpm lint`      | ESLint                              |
| `pnpm lint:fix`  | ESLint con correcciones automáticas |
| `pnpm format`    | Formatea con Prettier               |
| `pnpm test`      | Pruebas con Jest                    |
| `pnpm check`     | Tipos, lint, formato y pruebas      |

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

## Diseño

Las paletas salen del prototipo de [docs/prototype/](docs/prototype/) y se usan con `useTheme()`.
Tipografías: Quicksand (títulos) y Nunito (texto). Las pantallas y flujos están en
[docs/design.md](docs/design.md).
