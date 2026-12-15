# Arquitectura de Luna

Acordada con Julian el 12 de diciembre de 2026. Fuente original: documento "Arquitectura de la
app de seguimiento del periodo" en claude.ai. Este archivo es la copia de referencia en el repo.

La app se construye con Expo y React Native sobre Supabase, y cifra en el teléfono todos los
datos personales, así que ni el servidor ni el desarrollador pueden leerlos. Está pensada para
que una sola persona la construya y la mantenga sin servidores propios. Se publica primero en
Android y después en iOS, sin necesidad de Mac.

## Resumen de decisiones

| Tema             | Decisión                                                                         |
| ---------------- | -------------------------------------------------------------------------------- |
| Plataforma       | Solo celular. Android primero e iOS después, ambos compilados en la nube con EAS |
| Framework        | Expo + React Native + TypeScript                                                 |
| Roles            | Una sola app con dos roles: ella y su pareja                                     |
| Backend          | Supabase gestionado (Postgres, Auth, Edge Functions y Realtime)                  |
| Almacenamiento   | En la nube con cuenta, para que no pierda su historial si cambia de teléfono     |
| Inicio de sesión | Google y código por correo                                                       |
| Cifrado          | De extremo a extremo (E2E) en el teléfono, con frase de recuperación             |
| Sin conexión     | No en la versión 1; queda para una versión posterior                             |
| Predicción       | Por reglas, en el teléfono, sin IA                                               |
| Recomendaciones  | Contenido fijo por fase, incluido en la app                                      |

## Stack de la app

Todo usa librerías compatibles con Expo administrado, así que no hace falta tocar código
nativo. Las que llevan código nativo se prueban con un _development build_ de EAS en vez de
Expo Go.

| Necesidad                                  | Librería                                                                                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Navegación                                 | Expo Router (rutas por archivos, pestañas distintas para ella y la pareja)                           |
| Datos del servidor                         | TanStack Query sobre el cliente de Supabase                                                          |
| Estado local (tema, mascota, preferencias) | Zustand                                                                                              |
| Formularios y validación                   | React Hook Form + Zod                                                                                |
| Mascotas y gráficos                        | react-native-svg                                                                                     |
| Generar QR                                 | react-native-qrcode-svg                                                                              |
| Escanear QR                                | expo-camera                                                                                          |
| Notificaciones                             | expo-notifications (push y locales)                                                                  |
| Llaves y sesión                            | expo-secure-store                                                                                    |
| Bloqueo con huella o PIN                   | expo-local-authentication                                                                            |
| Criptografía                               | @noble/ciphers, @noble/curves, @noble/hashes (JS puro, auditado) + expo-crypto como fuente aleatoria |
| Frase de recuperación                      | @scure/bip39 (lista en español)                                                                      |
| Pruebas                                    | Jest para la predicción y el cifrado                                                                 |
| Compilación y publicación                  | EAS Build, EAS Submit y EAS Update                                                                   |

Ya instalado en el setup inicial: Expo SDK 58, React Native 0.88, Expo Router, TanStack Query,
Zustand + AsyncStorage, supabase-js, expo-secure-store y las fuentes. El resto se agrega con
`pnpm expo install` cuando llegue su fase.

### Estructura de carpetas

El documento original ponía las rutas en `app/` en la raíz; el setup las dejó en `src/app/`
(con alias `@/` = `src/`), y así se queda.

- `src/app/` rutas de Expo Router: `(auth)/`, `(ella)/`, `(pareja)/`
- `src/domain/` lógica pura sin dependencias de React: predicción de fases, reglas de
  recomendaciones, promedio de cuidados
- `src/crypto/` llaves, cifrado y descifrado, frase de recuperación
- `src/data/` acceso a Supabase y hooks de TanStack Query (único lugar que importa supabase-js)
- `src/content/` recomendaciones por fase en JSON
- `src/ui/` componentes y mascotas
- `src/theme/` paletas y tokens (ya existe)
- `src/store/` Zustand, solo preferencias de UI (ya existe)

`domain` y `crypto` son el corazón de la app y deben tener pruebas unitarias desde el primer día.

## Backend en Supabase y modelo de datos

Supabase solo guarda bloques cifrados y los datos mínimos para operar: quién está vinculado con
quién, el estado de cada cuidado y su calificación. Cada tabla tiene reglas por fila (RLS) que
limitan quién puede leerla o escribirla, como segunda barrera además del cifrado.

| Tabla           | Qué guarda                                                                                                                             | Qué queda en claro                                                                                      | Quién la lee                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `profiles`      | Rol (ella o pareja), llave pública y bloque cifrado con nombre, edad y preferencias                                                    | Rol y llave pública                                                                                     | El dueño; la pareja vinculada lee solo la llave pública         |
| `user_keys`     | Llave privada envuelta con la frase de recuperación, sal y parámetros del derivador                                                    | Nada útil sin la frase                                                                                  | Solo el dueño                                                   |
| `cycle_entries` | Un registro por día: flujo, síntomas, ánimo, energía, notas, peso, temperatura, relaciones y anticonceptivo, todo en un bloque cifrado | Identificador opaco por día (HMAC de la fecha) y fecha de actualización                                 | Solo ella                                                       |
| `couples`       | El vínculo entre ella y su pareja                                                                                                      | Los dos identificadores (al desvincular se borra la fila)                                               | Los dos miembros                                                |
| `pair_invites`  | Códigos LUNA-XXXX pendientes                                                                                                           | Hash del código y vencimiento (se borra al usarse)                                                      | Nadie directamente; solo las funciones SQL de invitar y canjear |
| `shared_status` | Lo que ella decidió compartir, cifrado para la llave de la pareja                                                                      | Fecha de actualización                                                                                  | Los dos miembros                                                |
| `share_prefs`   | Qué eligió compartir ella, cifrado con su llave                                                                                        | Nada                                                                                                    | Solo ella                                                       |
| `care_acts`     | Cada cuidado: descripción cifrada para los dos, estado y calificación                                                                  | Estado (pendiente, aceptado, rechazado), calificación 1–5, día de envío y día y hora de la calificación | Los dos; la pareja crea, ella califica                          |
| `push_tokens`   | Token de Expo Push de cada teléfono                                                                                                    | El token                                                                                                | Solo el dueño y las funciones del servidor                      |

- La fecha de cada registro no se guarda en claro: el identificador por día es un HMAC de la
  fecha con una llave que solo existe en su teléfono. Un año de registros pesa poco, así que la
  app descarga todos los bloques, los descifra y calcula el calendario en el teléfono.
- La calificación de los cuidados queda en claro para que una vista de Postgres calcule el
  promedio que define la cara de la mascota. Es un número de 1 a 5 sin datos de salud.
- El código de vinculación se canjea con una función SQL (`redeem_pair_invite`), que limita los
  intentos por cuenta. Las Edge Functions hacen solo dos cosas: enviar
  notificaciones push y borrar una cuenta con todos sus datos.

## Cifrado de extremo a extremo y llaves

Cada persona tiene una llave maestra que solo vive en su teléfono y en su frase de
recuperación; todo lo demás se deriva de ella. Si pierde el teléfono, recupera sus datos con la
frase. Si pierde también la frase, los datos no se pueden recuperar, ni siquiera por el
desarrollador.

### Llaves por persona

| Llave                                        | Para qué sirve                                           | Dónde vive                                                  |
| -------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------- |
| Llave maestra (32 bytes aleatorios)          | Origen de todas las demás, derivadas con HKDF            | expo-secure-store; respaldada envuelta en `user_keys`       |
| Llave de datos                               | Cifrar registros diarios y perfil con XChaCha20-Poly1305 | Se deriva al abrir la app, no se guarda                     |
| Llave de índice                              | Calcular el HMAC de cada fecha                           | Se deriva al abrir la app, no se guarda                     |
| Par de llaves X25519                         | Acordar con la pareja una llave compartida               | La pública en `profiles`; la privada se deriva              |
| Frase de recuperación (12 palabras, español) | Envolver la llave maestra con Argon2id para el respaldo  | Papel o gestor de contraseñas de ella; nunca en el servidor |

Detalles de la versión 1 (no cambiar sin migrar los datos guardados):

- Cada bloque cifrado es `v1.` + base64url(nonce de 24 bytes y texto cifrado), autenticado con un
  contexto que dice para qué y para quién es.
- Las llaves derivadas usan las etiquetas HKDF `luna/v1/data`, `luna/v1/index` y `luna/v1/x25519`.
- Argon2id usa 4 MiB y 1 pasada: la frase ya tiene 128 bits de azar y el cálculo corre en
  JavaScript. Los parámetros se guardan junto a cada respaldo.
- La frase se acepta sin tildes ni mayúsculas.

La frase la genera la app con la lista BIP39 en español (@scure/bip39) y se le pide escribirla
al crear la cuenta, confirmando dos palabras al azar.

### Llave de la pareja

Al vincularse, cada teléfono combina su llave privada X25519 con la pública del otro y obtiene
la misma llave de pareja sin que viaje por la red. Con ella se cifran el estado compartido y la
descripción de los cuidados. El QR incluye también la huella de la llave pública de ella, así
que el teléfono de él comprueba que la llave que entrega el servidor es la correcta. Con el
código escrito a mano se muestran seis dígitos de verificación en los dos teléfonos.

### Qué pasa en cada caso

1. **Teléfono nuevo:** inicia sesión, escribe su frase, la app desenvuelve la llave maestra y
   descarga y descifra todo.
2. **Frase olvidada, teléfono intacto:** desde ajustes genera una frase nueva sin perder datos,
   porque la llave maestra sigue en el teléfono.
3. **Frase y teléfono perdidos:** puede empezar de cero con la misma cuenta; los registros
   anteriores quedan ilegibles y se borran.
4. **Desvinculación:** se borran el vínculo y el estado compartido. La pareja no recibe nada nuevo.

Las notificaciones push nunca llevan datos de salud (p. ej. "Tienes un cuidado nuevo por
revisar"), porque pasan por los servidores de Expo y de Google.

## Flujos principales

La vinculación se hace en persona y todo lo demás pasa por Supabase cifrado; el servidor solo ve
el estado de los cuidados y su calificación.

```mermaid
sequenceDiagram
    participant E as Teléfono de ella
    participant S as Supabase
    participant P as Teléfono de la pareja
    E->>S: Crea invitación LUNA-XXXX (hash, vence en 15 min)
    E-->>P: Muestra QR / código cara a cara (no pasa por el servidor)
    P->>S: Función SQL canjea el código y crea el vínculo
    Note over E,P: Ella confirma que los seis dígitos coinciden
    Note over E,P: Cada teléfono deriva la llave de pareja (X25519)
    E->>S: Publica shared_status cifrado (fase + campos activados)
    S-->>P: Realtime avisa; P descifra y muestra
    P->>S: Inserta care_act (pendiente)
    S-->>E: Webhook → Edge Function → push "cuidado nuevo"
    E->>S: Acepta y califica 1–5 (o rechaza)
    S-->>P: Vista recalcula el promedio → cara de la mascota
```

- **Vinculación:** ella genera el código desde su app. Él lo escanea o lo escribe, una función
  SQL valida que no haya vencido ni se haya usado y crea el vínculo. Después cada teléfono
  deriva la llave de pareja y muestra los mismos seis dígitos. Hasta que ella confirma que
  coinciden no se publica nada: es la única forma de que su teléfono compruebe la llave de él.
  Con seis dígitos, un servidor malicioso podría fabricar llaves que coincidan probando muchas;
  la huella del QR lo impide para la llave de ella.
- **Estado compartido:** cada vez que ella registra algo o cambia lo que comparte, su teléfono
  recalcula la fase y publica el estado con la fase, su mascota y solo los campos que ella
  activó. Supabase Realtime avisa al teléfono de él para que lo actualice (y, por si se pierde
  un aviso, él vuelve a preguntar cada 10 segundos y al volver a la app).
- **Cuidados:** ella se entera dentro de la app (Realtime, un banner y un globito en la pestaña).
  Pendiente: al insertarse un cuidado, un webhook de la base de datos llamará a una Edge
  Function que le enviará el push. Cuando ella califica, una vista de Postgres recalcula el
  promedio del día en que calificó y la mascota de él cambia de cara según los umbrales del diseño
  ([docs/design.md](design.md#cuidados-de-la-pareja)).
- **Recordatorios del periodo:** notificaciones locales que su teléfono programa a partir de la
  predicción; no pasan por ningún servidor.
- **Recomendaciones:** la app de él elige el contenido de la fase actual desde el JSON incluido
  en la app.

## Seguridad, Play Store y costos

Medidas desde la versión 1:

- RLS activado en todas las tablas, con pruebas que intentan leer datos ajenos y deben fallar.
- Solo la llave pública (publishable/anon) de Supabase va en la app; la de servicio vive
  únicamente en las Edge Functions.
- Bloqueo opcional con huella o PIN al abrir la app, y contenido oculto en el selector de apps
  recientes.
- Ningún SDK de analítica ni de publicidad. Los reportes de errores, si se agregan, no llevan
  datos del usuario.
- Borrado de cuenta desde la app y desde una página web, que borra todas las filas del usuario.
- Exportación de sus registros en un archivo descifrado en su teléfono.
- Los códigos LUNA-XXXX son de un solo uso, vencen en 15 minutos y la función de canje limita
  los intentos.

### Requisitos de Google Play

- Política de privacidad publicada en una URL.
- Formulario de seguridad de datos, declarando datos de salud cifrados y no compartidos.
- Declaración de app de salud en la consola.
- Borrado de cuenta accesible desde la app y desde la web.

### Costos aproximados para empezar

| Servicio                               | Costo                                                              |
| -------------------------------------- | ------------------------------------------------------------------ |
| Cuenta de desarrollador de Google Play | 25 USD, un solo pago                                               |
| Supabase plan gratis                   | 0 USD; pausa el proyecto tras una semana sin uso. Pro ≈ 25 USD/mes |
| EAS plan gratis                        | 0 USD, con compilaciones limitadas al mes                          |
| Apple Developer, cuando llegue iOS     | 99 USD al año                                                      |

Los precios cambian con frecuencia; confirmarlos al crear cada cuenta.

### Supabase frente a AWS Amplify

Se evaluó AWS Amplify Gen 3 con Lambda (diciembre de 2026) y se eligió Supabase: precio fijo,
todo en un solo servicio y SDK para React Native probado. Para que una migración futura siga
siendo posible:

- Todo el acceso a Supabase vive en `src/data`; las pantallas nunca lo llaman directamente.
- No se usan funciones exclusivas de Supabase que no hagan falta, como Storage o triggers sobre
  el esquema `auth`.
- Las Edge Functions son pequeñas y no tienen lógica de negocio.

## Fases de desarrollo

Cada fase termina con una versión instalable en Android para probarla con ella:

1. **Base:** proyecto Expo con TypeScript, Expo Router, temas y mascotas, Supabase con inicio
   de sesión por Google y por correo. (El setup del proyecto ya está en `main`.)
2. **Cifrado:** llave maestra, frase de recuperación, derivación de llaves y pruebas unitarias
   de todo el módulo antes de guardar datos reales.
3. **Registro de ella:** registro diario, calendario, historial de ciclos y predicción de fases
   con sus pruebas.
4. **Vinculación:** código y QR, llave de pareja, estado compartido y controles de qué se comparte.
5. **Vista de la pareja:** fase actual, recomendaciones por fase y mascota.
6. **Cuidados:** registro de cuidados, notificaciones push, aceptar o rechazar, calificación y
   ánimo de la mascota.
7. **Publicación:** bloqueo con huella, exportación, borrado de cuenta, política de privacidad,
   formularios de Google Play y prueba cerrada.

Después de la versión 1 quedan el registro sin conexión y la versión de iOS.
