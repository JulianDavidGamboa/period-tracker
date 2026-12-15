# Fase 4: vinculación

Vincular a ella con su pareja (código y QR) y publicar solo lo que ella decida compartir.
Rama `feat/fase-4-vinculacion` (sale de `feat/fase-3-registro`). Entrega: `ask-on-risk`.
Pruebas: `pnpm check` (Jest) y `supabase/tests/run.sh` (Docker).

## Specs

- **S1 Invitación:** ella genera un código `LUNA-XXXX` y su QR. Un solo uso, vence en 15
  minutos, el servidor guarda solo el hash. La app muestra "Pídele a tu pareja que escanee este
  código desde su app", "o comparte el código", "Esperando a tu pareja…" / "Vinculada con tu
  pareja".
- **S2 Canje:** "Vincúlate con tu pareja", "Escanea su código QR o escribe el código que aparece
  en su app.", botón "Escanear código QR", campo "O escribe el código" (mayúsculas), "Vincular".
  Lo hace una función SQL (decisión del usuario, L2) que limita los intentos.
- **S3 Llave de pareja:** X25519. El QR lleva la huella de la llave pública de ella; con código
  escrito se muestran seis dígitos en los dos teléfonos.
- **S4 Estado compartido:** cifrado con la llave de pareja. Fase siempre; días para el periodo,
  ánimo y síntomas solo si ella los activa. Peso, temperatura, relaciones, anticonceptivo y
  notas nunca. Se publica al registrar algo o cambiar lo que comparte.
- **S5 Controles:** "Qué puede ver tu pareja": "Fase del ciclo" (siempre, bloqueado: "así recibe
  recomendaciones"), "Días para tu periodo", "Estado de ánimo", "Síntomas". Apagados al vincular.
- **S6 Desvinculación:** se borran el vínculo y el estado compartido. La pareja no recibe nada
  nuevo. Cambiar las llaves de cualquiera también rompe el vínculo.

Supuestos (no pedidos, revisables):

- Ella confirma que los seis dígitos coinciden antes de publicar nada, también si usó el QR: es
  la única forma de que su teléfono compruebe la llave de él, y protege si alguien adivina el
  código.
- La vista de él (fase, recomendaciones, mascota) es la fase 5.
- Límite de seis dígitos: un servidor malicioso podría fabricar llaves que coincidan probando
  muchas. Se conserva el diseño; la huella del QR sí lo impide para la llave de ella.

## Tasks

- [x] T1 (S1, S3, S4) Dominio y cifrado: código, QR, llave de pareja, dígitos, estado compartido. Inline. RED→GREEN, 69 pruebas.
- [x] T2 (S1, S2, S6) Migración y pruebas RLS. Inline. `rls.sh`: todo correcto.
- [x] T3 (S1-S6) Capa de datos. Inline.
- [x] T4 (S1, S2, S5, S6) Pantallas y dependencias (cámara, QR). Inline.
- [x] T5 Documentos, verificación independiente y review. Inline + verificador.

## Log

- L1 (2026-12-13): "Listo, ya cargo. Sigue con la siguiente fase"
- L2 (2026-12-13): a "¿Edge Function o función SQL?" respondió "Función SQL". Actualizar
  docs/architecture.md.
- L3 (2026-12-13): el verificador halló que volver a vincularse con la misma pareja saltaba la
  confirmación (prueba RED→GREEN) y que la renovación del código dependía del reloj del
  teléfono. Corregidos. Queda abierto: con dos teléfonos en la cuenta de ella, cada uno tiene
  sus propios interruptores y el más viejo puede volver a publicar lo que apagó en el otro.
- L4 (2026-12-13): review nativo (riesgo, resiliencia, fiabilidad). Tres hallazgos críticos
  corregidos: códigos sondeables al crearlos y interruptores distintos en cada teléfono (ahora
  en `share_prefs`, cifrados; cierra lo abierto en L3). Aprobado con 6 advertencias sin
  bloquear en `src/data/pairing.ts`, su prueba, `usePublishShared.ts` y `partner.tsx`.
  Pendiente: probar en dos teléfonos.
- L5 (2026-12-13): sobre el día del ciclo con los días apagados: "Dejalo como dice el diseno". Se
  comparte siempre junto con la fase (docs/design.md, "Día N de su ciclo"). Cierra S4.
