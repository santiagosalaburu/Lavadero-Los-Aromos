-- =========================================================
-- LAVADERO LOS AROMOS — Setup inicial de Supabase
-- Pegar completo en SQL Editor y ejecutar (Run) una sola vez.
-- =========================================================

-- ---------------------------------------------------------
-- 1) TABLAS
-- ---------------------------------------------------------

create table public.site_settings (
  id bigint primary key default 1,
  whatsapp_number text not null default '5492494464725',
  whatsapp_message_generic text not null default 'Hola, quiero consultar por un lavado. ¿Me pasan disponibilidad y precio?',
  instagram_handle text default '@lavadero-losaromos',
  instagram_url text default 'https://instagram.com/lavadero-losaromos',
  address text default 'Los Aromos 249, Tandil',
  maps_embed_url text,
  maps_directions_url text default 'https://www.google.com/maps/dir/?api=1&destination=Los+Aromos+249%2C+Tandil',
  hero_title text default '¿Hace cuánto no ves limpio tu auto?',
  hero_subtitle text default 'Lavado exterior, interior y detailing premium, con atención personalizada y turno previo. Elegí tu servicio y consultanos: te confirmamos disponibilidad y precio por WhatsApp.',
  about_title text default 'Cuidamos cada vehículo como si fuera propio',
  about_text text default 'Trabajamos con turno previo para dedicarle a cada auto y camioneta el tiempo y la atención que necesita, usando productos premium y cuidando cada detalle hasta la entrega.',
  footer_tagline text default 'Lavado premium de autos y camionetas en Tandil, con turno previo.',
  updated_at timestamptz not null default now(),
  constraint single_row check (id = 1)
);

create table public.services (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  highlight_text text,
  badge_text text,
  features jsonb not null default '[]'::jsonb,
  image_url text,
  price_auto integer not null,
  price_suv integer not null,
  price_camioneta integer not null,
  display_order integer not null default 0,
  is_active boolean not null default true
);

create table public.special_services (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  note text,
  description text,
  items jsonb not null default '[]'::jsonb,
  whatsapp_message text not null,
  display_order integer not null default 0,
  is_active boolean not null default true
);

create table public.gallery_works (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  image_before_url text not null,
  image_after_url text not null,
  display_order integer not null default 0,
  is_active boolean not null default true
);

create table public.about_points (
  id bigint generated always as identity primary key,
  icon_key text not null default 'users',
  title text not null,
  description text not null,
  display_order integer not null default 0,
  constraint valid_icon check (icon_key in ('users', 'sparkle', 'calendar', 'pin'))
);

-- ---------------------------------------------------------
-- 2) SEGURIDAD (Row Level Security)
-- Cualquiera puede LEER (la web pública lo necesita).
-- Nadie puede escribir con la clave pública: solo vos,
-- editando desde este panel logueado con tu cuenta.
-- ---------------------------------------------------------

alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.special_services enable row level security;
alter table public.gallery_works enable row level security;
alter table public.about_points enable row level security;

create policy "Lectura pública" on public.site_settings for select using (true);
create policy "Lectura pública" on public.services for select using (true);
create policy "Lectura pública" on public.special_services for select using (true);
create policy "Lectura pública" on public.gallery_works for select using (true);
create policy "Lectura pública" on public.about_points for select using (true);

-- ---------------------------------------------------------
-- 3) DATOS INICIALES (los mismos que hoy están fijos en el código,
-- para que al conectar la web no cambie nada visualmente)
-- ---------------------------------------------------------

insert into public.site_settings (id, maps_embed_url)
values (1, 'https://www.google.com/maps?q=Los+Aromos+249,+Tandil,+Buenos+Aires,+Argentina&output=embed')
on conflict (id) do nothing;

insert into public.services (slug, name, description, highlight_text, badge_text, features, image_url, price_auto, price_suv, price_camioneta, display_order) values
('express', 'Lavado Express', 'Ideal para mantener tu vehículo impecable, con la frecuencia que necesites.', null, null,
 '["Lavado exterior", "Aspirado interior", "Limpieza de mantenimiento"]'::jsonb,
 'assets/img/trabajos/hrv-despues.jpg', 20000, 25000, 30000, 1),
('premium', 'Lavado Premium', 'Nuestro servicio más completo.', 'No se trata solo de que el auto salga limpio: se trata de que se mantenga así por más tiempo.', 'Más elegido',
 '["Lavado exterior profundo y detallado", "Limpieza de llantas", "Cera rápida exterior", "Silicona en cubiertas", "Acondicionado de interiores", "Detalles finales antes de la entrega"]'::jsonb,
 'assets/img/trabajos/frontier-despues.jpg', 35000, 40000, 45000, 2);

insert into public.special_services (slug, title, note, description, items, whatsapp_message, display_order) values
('tapizados', 'Lavado de tapizados', 'Consultá el valor según la cantidad de asientos y su estado',
 'Limpieza profunda de tapizados de tela o cuero, ideal para renovar el interior del vehículo.',
 '[]'::jsonb,
 'Hola, quiero consultar por el lavado de tapizados. Quisiera saber precio y disponibilidad según el estado de mis asientos.', 1),
('otros', 'Otros trabajos especiales', 'Presupuesto a medida', null,
 '["Lavado de sillones", "Lavado de alfombras", "Otros trabajos especiales"]'::jsonb,
 'Hola, quiero consultar por un trabajo especial (sillones, alfombras u otro). ¿Me pasan más información?', 2);

insert into public.gallery_works (title, description, image_before_url, image_after_url, display_order) values
('Lavado Premium — Nissan Frontier', 'Lavado exterior profundo y detallado.', 'assets/img/trabajos/frontier-antes.jpg', 'assets/img/trabajos/frontier-despues.jpg', 1),
('Lavado Premium — Honda HR-V', 'Exterior e interior, detalles finales antes de la entrega.', 'assets/img/trabajos/hrv-antes.jpg', 'assets/img/trabajos/hrv-despues.jpg', 2),
('Lavado Premium — Ford Raptor', 'Lavado exterior profundo, llantas y cubiertas incluidas.', 'assets/img/trabajos/raptor-antes.jpg', 'assets/img/trabajos/raptor-despues.jpg', 3);

insert into public.about_points (icon_key, title, description, display_order) values
('users', 'Atención personalizada', 'Cada vehículo se atiende de forma individual, sin apuros.', 1),
('sparkle', 'Productos premium', 'Trabajamos con productos pensados para cuidar y proteger tu vehículo.', 2),
('calendar', 'Trabajo por turnos', 'Reservá tu horario y evitá esperas innecesarias.', 3),
('pin', 'Buena ubicación', 'Fácil de encontrar, en Los Aromos 249, Tandil.', 4);
