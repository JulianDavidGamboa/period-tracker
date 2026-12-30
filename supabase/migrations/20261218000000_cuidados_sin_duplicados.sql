-- Un reintento no duplica cuidados: el teléfono fija el id al crearlos y, si el envío ya había
-- llegado, la llave primaria lo rechaza (23505) y la app lo cuenta como enviado.
grant insert (id) on public.care_acts to authenticated;
