-- Fase 5: el teléfono de la pareja se entera al momento de lo que ella publica.
-- En altas y cambios Realtime aplica las políticas RLS. Los borrados no se pueden filtrar:
-- solo llevan la clave (couple_id, un identificador al azar), sin el contenido.
alter publication supabase_realtime add table public.shared_status;
