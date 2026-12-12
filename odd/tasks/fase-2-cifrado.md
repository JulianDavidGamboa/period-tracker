# Fase 2: Cifrado

Objetivo: llaves, frase de recuperación y respaldo, probados antes de guardar datos de salud.
Rama: `feat/fase-2-cifrado` (sobre `feat/fase-1-base`). Entrega: `ask-on-risk`.
Pruebas: Jest (`pnpm test`) y `supabase/tests/run.sh` para RLS.

## Specs

De `docs/architecture.md`:

- S1. "Llave maestra (32 bytes aleatorios)"; "Derivadas con HKDF": datos, índice y par X25519. "Cifrar registros diarios y perfil con XChaCha20-Poly1305". HMAC de cada fecha.
- S2. "Frase de recuperación (12 palabras, español)", BIP39; "Envolver la llave maestra con Argon2id".
- S3. La llave maestra vive en `expo-secure-store`; respaldada envuelta en `user_keys`. Llave pública en `profiles`.
- S4. "se le pide escribirla al crear la cuenta, confirmando dos palabras al azar".
- S5. Teléfono nuevo: escribe la frase y recupera la llave. Frase olvidada: "genera una frase nueva sin perder datos". Frase y teléfono perdidos: "puede empezar de cero".
- S6. "RLS activado en todas las tablas, con pruebas que intentan leer datos ajenos y deben fallar."
- S7. "pruebas unitarias de todo el módulo antes de guardar datos reales".

Decisiones (no pedidas por el usuario):

- Argon2id con 4 MiB, 1 pasada: la frase ya tiene 128 bits, y el cálculo corre en JavaScript. Los parámetros se guardan junto al respaldo.
- La frase se acepta sin tildes ni mayúsculas.
- El nombre cifrado queda para la fase 3, cuando Inicio lo muestre.

## Tasks

- T1. Módulo `src/crypto` con pruebas (S1, S2, S7). Inline.
- T2. Migración y pruebas de RLS (S3, S6). Inline.
- T3. Capa de datos de llaves (S3, S5). Inline.
- T4. Pantallas de frase, recuperación y ruteo (S4, S5). Inline.

## Log

- L1. Usuario (2026-12-12): "sigamos con la fase 2, el cifrado"
- L2. T1-T4 escritas; `pnpm check` (24 pruebas) y `supabase/tests/run.sh` pasan. Sin prueba en dispositivo ni contra el proyecto de Supabase.
- L3. Verificación independiente: corregidos bucle de la pantalla de error, respaldo pisado por un teléfono desactualizado, arranque sin conexión, llave local ilegible y rol al recuperar.
- L4. Pendiente: probar en teléfono el ciclo cifrar/descifrar (`TextDecoder`) antes de la fase 3; aplicar la migración en Supabase; review nativa.
- L5. Review nativa de `be47c51..63dc5e6`: aprobada. Avisos no bloqueantes: (a) si se pierde la respuesta al renovar la frase, la app dice que no guardó aunque la frase vieja ya no sirve; (b) "Cancelar" sigue activo mientras se guarda al empezar de cero; (c) sin señal, la primera revisión puede quedarse cargando; (d) una revisión en vuelo puede pisar `ready`; (e) frase nueva sin pedir huella o PIN (fase 7); (f) `new-phrase` en blanco si falla SecureStore; (g) sin pruebas de la orquestación.
- L6. Usuario: "si" (corregir los dos avisos antes de probar). Corregidos (a) reconciliando con el servidor tras un error al guardar, y (b) bloqueando cancelar, salir y cerrar sesión mientras se guarda.
