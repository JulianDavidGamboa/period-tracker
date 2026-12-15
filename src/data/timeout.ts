/** React Native no corta una conexión colgada, así que cada petición lleva límite. */
export function timeout(): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), 20_000);
  return controller.signal;
}
