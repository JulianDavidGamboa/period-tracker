# Diseño de Luna

Fuente: prototipo interactivo "Prototipo app de periodo" en claude.ai (canvas de diseño). El
código fuente del prototipo está en [docs/prototype/](prototype/) y es la referencia exacta de
textos, colores y comportamiento. Frame de referencia: 390 × 844 (teléfono), esquinas de 44 px.

Nombre provisional de la app: **Luna**. Todo el texto de la interfaz va en español, con tono
cálido y cercano ("¡Hola, linda!", "Tu ciclo, con cariño").

## Principios visuales

"Suave, redondo y con carita". Fondos casi blancos, un color pastel que ella elige y un tono
profundo de la misma familia para textos y botones, así todo se lee bien en cualquier paleta.

- Esquinas de 22 a 32 px, botones tipo píldora, sombras muy suaves teñidas del color del tema.
- La mascota flota (3,2 s, ±6 px) y parpadea (cada 4 s); los botones rebotan al tocarlos
  (`scale(.94)`); al guardar suben corazoncitos y un toast; cada pantalla entra deslizándose
  desde abajo (fadeUp 0,35 s).
- Contenido de salud con aviso: "Contenido orientativo basado en guías generales de salud. No
  reemplaza la consulta médica."

## Paletas

Seis paletas; **Rosa nube** por defecto. Ella elige en la pantalla Estilo y toda la app cambia.
Ya están en `src/theme/palettes.ts`.

| Id        | Nombre    | primary   | deep (texto/botones) | soft      | bg        | ink (texto) |
| --------- | --------- | --------- | -------------------- | --------- | --------- | ----------- |
| `rosa`    | Rosa nube | `#F59BBE` | `#B23A68`            | `#FDE4EE` | `#FFF8FB` | `#4A2A3A`   |
| `lavanda` | Lavanda   | `#BCA6F2` | `#6A4CB5`            | `#EEE8FD` | `#FBF9FF` | `#33284D`   |
| `menta`   | Menta     | `#8EDCC4` | `#2B7A62`            | `#E2F6EF` | `#F7FDFA` | `#1F3D33`   |
| `durazno` | Durazno   | `#FFBC9C` | `#A34B26`            | `#FFEBE0` | `#FFFAF6` | `#4A2E22`   |
| `cielo`   | Cielo     | `#9BCBF3` | `#2C6AA0`            | `#E3F0FC` | `#F7FBFF` | `#1F3247`   |
| `limon`   | Limón     | `#F3D97E` | `#7A6100`            | `#FBF3D3` | `#FFFDF5` | `#3D3415`   |

- `primary`: acentos, mascota, días de periodo. `deep`: textos destacados y botones. `soft`:
  tarjetas, chips, ventana fértil. `bg`: fondo de pantalla.
- Sombra: el `deep` de la paleta al 10–12 % de opacidad (p. ej. `rgba(178,58,104,.10)`).
- Nota: en el prototipo cada paleta tiene su propio `ink`; `src/theme/tokens.ts` hoy usa uno
  solo (`#4A2A3A`). Al construir pantallas, moverlo a la paleta.
- Color fijo para corazones de calificación: `#F0628F`. Interruptor apagado: `#DCD3D8`.

## Tipografía

- **Quicksand** (600, 700): títulos y números, letras redondas y amables. Título de pantalla
  26 px / 700.
- **Nunito** (400, 600, 700, 800): textos y botones, muy legible en tamaños pequeños. Etiqueta
  "LUNA" sobre el título: 13 px, 700, mayúsculas, `letter-spacing .08em`, color `deep`.

## Fases del ciclo (ciclo de 28 días de ejemplo)

| Fase      | Días  | Marca en el calendario                                        | Cara de la mascota | Accesorio              |
| --------- | ----- | ------------------------------------------------------------- | ------------------ | ---------------------- |
| Menstrual | 1–5   | Relleno `primary`; borde discontinuo si es previsto (futuro)  | dormida            | bolsa de agua caliente |
| Folicular | 6–12  | Sin marca                                                     | feliz              | flor                   |
| Ovulación | 13–15 | Ventana fértil días 10–15 en `soft`; día 14 con anillo `deep` | brillo             | brillitos              |
| Lútea     | 16–28 | Sin marca                                                     | feliz              | mantita                |

La lógica real de predicción irá en `src/domain` (reglas, sin IA); estos rangos son los del
prototipo para un ciclo de 28 días.

## Mascotas y ánimos

Ella elige su mascota; la pareja la ve en su app con el ánimo de ella. La mascota toma el color
`primary`/`deep` del tema. Componente de referencia: `docs/prototype/Mascota.dc.html` (SVG con
props `kind`, `mood`, `acc`, `primary`, `deep`, `ink`, `size`).

- **7 mascotas:** Lunita (`luna`, bolita/luna), Gatita (`gata`), Perrito (`perro`), Pollita
  (`pollita`), Pececito (`pez`), Nubecita (`nube`), Fresita (`fresa`).
- **9 ánimos:** feliz, tranquila, dormida, brillo, sensible (con lágrima), irritable (cejas),
  estresada (gota de sudor), triste (lágrima), amada (ojos de corazón).
- **Accesorios:** bolsa, flor, brillos, manta, corazones (la pareja ve corazones cuando ella
  aceptó 2 o más cuidados).

Las mascotas grandes (bienvenida, login y pestañas) son 3D con three.js
(`src/ui/mascot3d`): sombreado plano pastel, respiran, flotan y parpadean; un toque las hace saltar
y arrastrando giran. Solo la pantalla visible dibuja en 3D. Las miniaturas (selector de mascota y de
rol) siguen en `react-native-svg`. Cara y accesorios salen de los mismos trazos en las dos
versiones (`src/ui/mascot/data.ts`).

## Navegación

Barra inferior flotante (píldora separada de los bordes, con sombra suave y sin desenfoque) con 5
pestañas (la activa con fondo `soft` y texto `deep`):
**Inicio · Calendario · Registro (+) · Pareja (♥) · Estilo**. La pestaña Pareja muestra un
globito con el número de cuidados por calificar.

En la app real habrá dos grupos de rutas: `(ella)/` con estas pestañas y `(pareja)/` con la
vista de la pareja.

## Pantallas y flujos

### Acceso (login y registro), `Login.dc.html`

1. **Bienvenida:** carrusel de las 7 mascotas (cambia cada 2,2 s, con puntitos), "Luna · Tu
   ciclo, con cariño", "Registra cómo te sientes, entiende cada fase y deja que tu pareja te
   acompañe." Botones **Crear cuenta** y **Ya tengo cuenta**.
2. **Rol:** "¿Cómo vas a usar Luna?" Dos tarjetas: **Llevo mi ciclo** (ella, Gatita brillo) y
   **Acompaño a mi pareja** (pareja, Perrito amada). Continuar.
3. **Crear cuenta:** nombre ("¿Cómo te llamamos?"), correo, contraseña con ojo para mostrar,
   casilla "Acepto los términos y la política de privacidad. Mis datos de salud son solo
   míos.", Crear cuenta, separador "o", **Continuar con Google**.
4. **Iniciar sesión:** "¡Qué bueno verte!", correo, contraseña, "¿Olvidaste tu contraseña?",
   Google.
5. **Recuperar:** correo y "Enviar enlace", con confirmación.

Botón de volver en todos los pasos menos la bienvenida. **Pendiente de alinear:** la
arquitectura acordó Google + **código por correo** (sin contraseña). Al implementar, el campo
de contraseña y "Recuperar contraseña" se reemplazan por "te enviamos un código" con su
pantalla para escribirlo; el resto del flujo se mantiene. Después del registro va la creación
y confirmación de la frase de recuperación (ver arquitectura).

### Inicio

- Encabezado: "LUNA", "¡Hola, linda!", fecha; botón redondo (paleta) que lleva a Estilo.
- Anillo de progreso del ciclo con la mascota en el centro (cara y accesorio según la fase):
  "Día N de tu ciclo", "Fase X".
- Tarjetas: **Próximo periodo** (en N días) y **Ventana fértil** (es hoy / en N días).
- **Para ti hoy:** mensaje para ella según la fase (texto `mine` de cada fase en el prototipo).
- Botón **Registrar cómo me siento** → Registro.

### Calendario e historial

- Mes con flechas, "Volver a hoy" si no es el mes actual (rango del prototipo: 12 meses atrás,
  3 adelante). Semana empieza en lunes (L M M J V S D).
- Leyenda: Periodo · Previsto · Fértil · Ovulación. Hoy en negrita (800); día seleccionado con
  doble anillo blanco + `ink`.
- "Toca un día para ver cómo se sintió" abre el **popup del día**:
  - Título "Sábado 12 de diciembre", "Día N · Fase", estado (Periodo registrado / previsto,
    Ovulación estimada, Día fértil, Hoy, Día tranquilo).
  - Con registro: carita del ánimo y filas Ánimo, Energía, Flujo, Síntomas, Peso y Nota (si hay).
  - Sin registro: "Este día aún no llega. Se espera el periodo." / "No hay registro para este día."
  - Si es hoy: botón **Editar registro de hoy** → Registro.
  - Si es un día pasado: botón **Agregar registro** o **Editar registro**. Así se anota el último
    periodo al empezar y se corrigen olvidos.
- **Historial de ciclos:** últimos 6 ciclos con rango de fechas, duración, barra (parte de
  periodo en `primary`, resto en `soft`) y una nota corta; tocar uno salta al mes en el
  calendario. Resumen: **Ciclo promedio** y **Periodo promedio**.

### Registro diario

"¿Cómo te sientes?" · "Hoy, 12 de diciembre · día N".

- **Flujo:** Manchado, Ligero, Medio, Abundante (con 1–3 gotitas).
- **Síntomas** (multiselección): Cólicos, Dolor de cabeza, Hinchazón, Senos sensibles, Acné,
  Antojos, Cansancio, Náuseas.
- **Ánimo** (caritas): Feliz, Tranquila, Sensible, Irritable, Estresada, Triste.
- **Energía** (segmentado): Baja, Media, Alta.
- **Peso (opcional)** en kg y **Notas**.
- **Más datos (opcional)** plegable: Temperatura basal (°C), Relaciones (No / Con protección /
  Sin protección), Anticonceptivo (Ninguno / Pastilla tomada / Pastilla olvidada / DIU o
  implante / Otro). Aviso: "Estos datos son solo tuyos: nunca se comparten con tu pareja."
- **Guardar registro** → corazoncitos + "¡Registro guardado!".

### Pareja: compartir (vista de ella)

Segmentado **Compartir (ella)** / **Vista de pareja** (en el prototipo ambas vistas están en la
misma pantalla; en la app son roles distintos).

- **Vinculación:** "Pídele a tu pareja que escanee este código desde su app", QR, "o comparte
  el código" **LUNA-XXXX**, estado "Esperando a tu pareja…" / "Vinculada con tu pareja".
- **Confirmación:** al vincularse, ella ve los seis dígitos y elige **Coinciden** / **No
  coinciden**. Los interruptores empiezan apagados en cada vínculo nuevo. **Desvincular** pide
  confirmación y está en las dos apps.
- **Qué puede ver tu pareja** (interruptores): Fase del ciclo (siempre, bloqueado: "así recibe
  recomendaciones"), Días para tu periodo, Estado de ánimo, Síntomas.
- **Cuidados por calificar:** "Tu pareja dice que te cuidó" con cada cuidado, calificación de
  1 a 5 corazones ("¿Qué tal lo hizo?") o **No fue así**. "Tu nota cambia la carita de tu
  mascota en la app de tu pareja."
- Si hay cuidados pendientes y ella está en otra pestaña, aparece un **banner** arriba ("Tu
  pareja registró un cuidado") que lleva a esta pantalla.

### Pareja: vista de la pareja

- **Vincúlate con tu pareja:** "Escanea su código QR o escribe el código que aparece en su
  app." Botón **Escanear código QR**, campo "O escribe el código" (mayúsculas) y **Vincular**.
- **Hoy ella está en Fase X**, línea "Día N de su periodo" / "Su periodo llega en N días" (solo
  si ella comparte días; si no, "Día N de su ciclo"), su ánimo y síntomas si los comparte, y su
  mascota con la cara que corresponda. Si lo publicado no es de hoy (ella no ha abierto la
  app), dice "Ella estaba en Fase X" y la fecha de la última actualización, sin días, ánimo ni
  síntomas.
- **Mimos de hoy / ¿Qué hiciste por ella hoy?** (multiselección): Le preparé algo rico, Bolsa
  de agua caliente, Masaje, La escuché, Plan tranquilo juntos, Ayudé en casa, Le llevé un
  detalle. **Enviar para que ella confirme**. Lista de enviados con estado: Por confirmar,
  Confirmado / Calificado N/5, No confirmado.
- **Cómo puedes acompañarla:** 3 recomendaciones de la fase actual + aviso de contenido
  orientativo.

### Estilo (selector de tema)

- **Elige tu color:** las 6 paletas como tarjetas; la elegida con borde `deep`. "Toda la app
  cambia contigo." Toast "¡Nuevo look!".
- **Elige tu mascota:** las 7 mascotas; la elegida con fondo `soft` y cara brillo. "Tu pareja
  la verá en su app con tu estado de ánimo."

## Cuidados de la pareja

Evita registros falsos: la pareja registra, **ella confirma**.

1. La pareja marca uno o más cuidados y los envía → quedan **pendientes**.
2. Ella recibe aviso (push sin datos de salud + banner + globito en la pestaña Pareja).
3. Ella califica cada uno de **1 a 5 corazones** (aceptado) o **No fue así** (rechazado).
4. El promedio de los aceptados el último día en que ella calificó define la cara de la mascota
   que ve la pareja. La cara **se mantiene de un día al otro**: cambia cuando ella califica
   (aunque el cuidado sea de antes) o registra un ánimo, y gana lo más reciente de los dos.

| Promedio | Cara      |
| -------- | --------- |
| ≥ 4,5    | amada     |
| ≥ 3,5    | feliz     |
| ≥ 2,5    | tranquila |
| ≥ 1,5    | sensible  |
| < 1,5    | triste    |

Sin calificaciones ni ánimo compartido, la mascota de la pareja muestra la cara de la fase.
Mensaje para la pareja: "Ella te calificó con 4,5 de 5 en promedio. Ahora se
siente muy querida."

## Recomendaciones por fase (contenido del prototipo)

Contenido fijo (irá en `src/content/` como JSON). Para ella, un mensaje; para la pareja, 3 tips.

- **Menstrual.** Ella: "Tu cuerpo se está renovando. Descansa, toma mucha agua y date calorcito
  en el vientre si hay cólicos." Pareja: Calorcito y mimos · Comida con hierro · Plan tranquilo.
- **Folicular.** Ella: "Tu energía va subiendo. Buen momento para empezar algo nuevo o moverte
  un poco más." Pareja: Propón algo nuevo · Plan activo · Escucha sus ideas.
- **Ovulación.** Ella: "Te sientes con más energía y más sociable. Estás en tu ventana fértil,
  tenlo presente." Pareja: Cita especial · Plan social · Ventana fértil.
- **Lútea.** Ella: "Puede que te sientas más sensible o con antojos. Sé amable contigo y baja el
  ritmo si lo necesitas." Pareja: Paciencia y escucha · Antojos inteligentes · Menos sal y cafeína.

Las descripciones completas de cada tip están en `docs/prototype/Main.dc.html` (objeto `PH`).

## Preguntas abiertas

- Nombre definitivo de la app (Luna es provisional).
- Temperatura, relaciones y anticonceptivo: Julian los valida con su pareja; en el prototipo
  ya están como opcionales y privados.
- Quizá más paletas en el futuro.
