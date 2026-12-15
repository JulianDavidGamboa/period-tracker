/**
 * Capa de datos: el único punto de acceso al backend.
 * Aquí irán los repositorios (ciclos, registros, vínculo con la pareja, cuidados)
 * y el cifrado E2E antes de enviar cualquier dato personal.
 */
export * from './auth';
export * from './cares';
export * from './entries';
export * from './keys';
export * from './pairing';
export { isSupabaseConfigured } from './env';
