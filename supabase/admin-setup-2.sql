-- =========================================================
-- LAVADERO LOS AROMOS — Ajuste: foto de portada editable
-- Pegar y ejecutar en SQL Editor (además de setup.sql y
-- admin-setup.sql, que ya corriste). Es seguro correrlo una
-- sola vez; si lo corrés de nuevo no rompe nada (usa "if not
-- exists").
-- =========================================================

alter table public.site_settings
  add column if not exists hero_image_url text;

update public.site_settings
  set hero_image_url = 'assets/img/trabajos/frontier-despues.jpg'
  where id = 1 and hero_image_url is null;
