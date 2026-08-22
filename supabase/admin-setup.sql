-- =========================================================
-- LAVADERO LOS AROMOS — Setup del panel de administración
-- Pegar completo en SQL Editor y ejecutar (Run) una sola vez.
-- Requiere haber corrido antes supabase/setup.sql.
-- =========================================================

-- ---------------------------------------------------------
-- 1) PERMISOS DE ESCRITURA (solo para usuarios logueados)
-- Hasta ahora las tablas solo permitían LECTURA pública.
-- Estas políticas agregan: cualquier usuario autenticado con
-- Supabase Auth (es decir, alguien que inició sesión con
-- usuario y contraseña válidos desde /admin.html) puede
-- actualizar los datos. Un visitante común, sin sesión
-- iniciada, sigue sin poder escribir nada.
-- ---------------------------------------------------------

create policy "Escritura autenticada" on public.site_settings
  for update to authenticated using (true) with check (true);

create policy "Escritura autenticada" on public.services
  for update to authenticated using (true) with check (true);

create policy "Escritura autenticada" on public.special_services
  for update to authenticated using (true) with check (true);

create policy "Escritura autenticada" on public.gallery_works
  for update to authenticated using (true) with check (true);

create policy "Escritura autenticada" on public.about_points
  for update to authenticated using (true) with check (true);

-- ---------------------------------------------------------
-- 2) PERMISOS PARA SUBIR IMÁGENES (Storage)
-- Igual que arriba: cualquiera puede VER las imágenes del
-- bucket "site-images" (ya lo permite el bucket público),
-- pero solo un usuario logueado puede subir o reemplazar
-- archivos ahí dentro.
-- ---------------------------------------------------------

create policy "Subida autenticada" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-images');

create policy "Reemplazo autenticado" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-images');

-- =========================================================
-- Con esto, la parte de base de datos queda lista. Todavía
-- falta crear el usuario (email + contraseña) para tu
-- cliente: eso se hace a mano desde el panel, no por SQL.
-- Ver instrucciones en el mensaje del chat.
-- =========================================================
