/**
 * Variables de entorno públicas del cliente.
 * Expo solo expone al bundle las que empiezan con EXPO_PUBLIC_.
 * Copia .env.example a .env y completa los valores de tu proyecto de Supabase.
 *
 * Nunca pongas aquí la service_role key ni otra clave secreta:
 * todo lo que lleva EXPO_PUBLIC_ termina dentro de la app.
 */
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseKey);
