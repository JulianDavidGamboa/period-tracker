/** Lo que se pudo leer del servidor después de un guardado que dio error. */
export type ServerBackup = { read: true; wrappedKey: string | null } | { read: false };

/**
 * Un error al guardar no significa que no se guardó: la respuesta pudo perderse.
 * Si el servidor tiene justo el respaldo enviado, la frase nueva ya es la válida.
 */
export function saveOutcome(
  sentWrappedKey: string,
  server: ServerBackup,
): 'saved' | 'not-saved' | 'unknown' {
  if (!server.read) return 'unknown';
  return server.wrappedKey === sentWrappedKey ? 'saved' : 'not-saved';
}
