# Prototipo de diseño (referencia)

Copia del código fuente del prototipo interactivo de Luna, hecho en un canvas de diseño de
claude.ai el 12 de diciembre de 2026. **No es código de la app** ni se compila: sirve como
referencia exacta de textos, colores, medidas, iconos SVG y comportamiento de cada pantalla.

Estos archivos dependen del runtime del canvas (`support.js`, plantillas `{{ }}`, `<sc-if>`,
`<sc-for>` y la clase `DCLogic`), así que no se abren solos en el navegador. Para verlo
funcionando, usa el enlace del prototipo en claude.ai.

| Archivo            | Qué contiene                                                                                                                                                                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Login.dc.html`    | Acceso: bienvenida, elección de rol, crear cuenta, iniciar sesión, recuperar                                                                                                                                                                              |
| `Main.dc.html`     | App de ella (390 × 844): Inicio, Calendario + popup del día + historial, Registro, Pareja (compartir, vincular, cuidados y vista de la pareja), Estilo, barra de pestañas. Al final, el objeto `PAL` (paletas) y `PH` (textos y recomendaciones por fase) |
| `Mascota.dc.html`  | Componente de mascota en SVG: 7 tipos, 9 ánimos, 5 accesorios                                                                                                                                                                                             |
| `Mascotas.dc.html` | Lámina con todas las mascotas y ánimos                                                                                                                                                                                                                    |
| `Sistema.dc.html`  | Sistema visual: paletas, tipografía, formas, fases y caritas                                                                                                                                                                                              |
| `canvas.json`      | Disposición de las láminas en el canvas                                                                                                                                                                                                                   |

La descripción en prosa está en [../design.md](../design.md). Si el prototipo y `design.md`
difieren, manda `design.md` (por ejemplo, el login real usa código por correo, no contraseña).
