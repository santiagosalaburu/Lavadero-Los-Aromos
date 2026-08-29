/* =========================================================
   LAVADERO LOS AROMOS — content.js
   =========================================================
   Trae el contenido editable (precios, textos, imágenes) desde
   Supabase y lo aplica al HTML ya existente.

   Si Supabase no responde (sin internet, proyecto pausado, etc.)
   la página sigue funcionando igual, con el contenido de respaldo
   que ya está escrito acá abajo y en el HTML — nunca se rompe.

   Para cambiar el proyecto de Supabase, modificar solo estas
   dos constantes:
   ========================================================= */
const SUPABASE_URL = 'https://fxazyvarsyqwocdqnghz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_10-Ghv0cJeNxGjL5PfJGWA_fGzNoNN4';

/* =========================================================
   CONTENIDO DE RESPALDO (fallback)
   Se usa si Supabase todavía no respondió o falló.
   Es el mismo contenido que estaba hardcodeado antes.
   ========================================================= */
window.LAVADERO_CONTACT = {
  whatsappNumber: '5492494464725',
  genericMessage: 'Hola, quiero consultar por un lavado. ¿Me pasan disponibilidad y precio?',
  tapizadosMessage: 'Hola, quiero consultar por el lavado de tapizados. Quisiera saber precio y disponibilidad según el estado de mis asientos.',
  otrosMessage: 'Hola, quiero consultar por un trabajo especial (sillones, alfombras u otro). ¿Me pasan más información?',
};

window.LAVADERO_SERVICES = {
  express: {
    name: 'Lavado Express',
    prices: { auto: 20000, suv: 25000, camioneta: 30000 },
  },
  premium: {
    name: 'Lavado Premium',
    prices: { auto: 35000, suv: 40000, camioneta: 45000 },
  },
};

const ABOUT_ICON_PATHS = {
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  sparkle: '<path d="m12 2 2.9 6.3 6.9.6-5.2 4.6 1.6 6.8L12 16.9 5.8 20.3l1.6-6.8L2.2 8.9l6.9-.6Z"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
};

/* =========================================================
   Cliente de Supabase (con manejo de errores defensivo)
   ========================================================= */
// En admin.html, admin.js crea el cliente primero (para el login) y lo
// expone acá antes de cargar este script, así se reutiliza la misma sesión
// autenticada en vez de crear un segundo cliente en paralelo.
let supabaseClient = window.LavaderoSupabase || null;
try {
  if (!supabaseClient && window.supabase && typeof window.supabase.createClient === 'function') {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  if (supabaseClient) window.LavaderoSupabase = supabaseClient;
} catch (err) {
  console.warn('Lavadero: no se pudo iniciar el cliente de Supabase. Se usa el contenido de respaldo.', err);
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

async function fetchTable(table, { order, onlyActive = true } = {}) {
  if (!supabaseClient) return null;
  try {
    let query = supabaseClient.from(table).select('*');
    if (onlyActive) query = query.eq('is_active', true);
    if (order) query = query.order(order, { ascending: true });
    const { data, error } = await withTimeout(query, 6000);
    if (!data && !error) throw new Error('tiempo de espera agotado');
    if (error) throw error;
    return data;
  } catch (err) {
    console.warn(`Lavadero: no se pudo leer la tabla "${table}" de Supabase. Se usa el contenido de respaldo.`, err.message || err);
    return null;
  }
}

/* =========================================================
   Helpers para aplicar datos al DOM
   ========================================================= */
function setText(id, value) {
  if (value === null || value === undefined || value === '') return;
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function setHref(id, value) {
  if (!value) return;
  const el = document.getElementById(id);
  if (el) el.setAttribute('href', value);
}

function setImgSrc(id, value) {
  if (!value) return;
  const el = document.getElementById(id);
  if (el) el.setAttribute('src', value);
}

function setListItems(id, items) {
  if (!Array.isArray(items) || !items.length) return;
  const el = document.getElementById(id);
  if (!el) return;
  const preserveIcon = el.querySelector('li svg') ? el.querySelector('li svg').outerHTML : '';
  el.innerHTML = items
    .map((text) => (preserveIcon ? `<li>${preserveIcon}${text}</li>` : `<li>${text}</li>`))
    .join('');
}

/* =========================================================
   Aplicar cada sección
   ========================================================= */
function applySiteSettings(rows) {
  const s = Array.isArray(rows) ? rows[0] : rows;
  if (!s) return;

  if (s.whatsapp_number) {
    window.LAVADERO_CONTACT.whatsappNumber = s.whatsapp_number;
    // El número visible como texto (acá y en el footer) se arma siempre a
    // partir de esta misma columna, para que nunca quede desactualizado
    // respecto del link real de WhatsApp.
    setText('whatsappNumberDisplay', `+${s.whatsapp_number}`);
    setText('footerWhatsappLink', `WhatsApp: +${s.whatsapp_number}`);
  }
  if (s.whatsapp_message_generic) window.LAVADERO_CONTACT.genericMessage = s.whatsapp_message_generic;

  setText('heroTitle', s.hero_title);
  setText('heroSubtitle', s.hero_subtitle);
  setImgSrc('heroImage', s.hero_image_url);
  setText('aboutTitle', s.about_title);
  setText('aboutText', s.about_text);
  setText('footerTagline', s.footer_tagline);
  setText('locationAddress', s.address);

  if (s.instagram_url) {
    setHref('instagramLinkMain', s.instagram_url);
    setHref('footerInstagramLink', s.instagram_url);
  }
  if (s.instagram_handle) {
    const mainLink = document.getElementById('instagramLinkMain');
    if (mainLink) mainLink.textContent = s.instagram_handle;
    setText('footerInstagramLink', `Instagram: ${s.instagram_handle}`);
  }

  setHref('mapsDirectionsBtn', s.maps_directions_url);
  if (s.maps_directions_url) {
    const footerAddr = document.getElementById('footerAddressLink');
    if (footerAddr) {
      footerAddr.setAttribute('href', s.maps_directions_url);
      if (s.address) footerAddr.textContent = s.address;
    }
  }
  if (s.maps_embed_url) {
    const iframe = document.getElementById('mapsEmbedFrame');
    if (iframe) iframe.setAttribute('src', s.maps_embed_url);
  }
}

function applyServices(rows) {
  if (!Array.isArray(rows) || !rows.length) return;

  rows.forEach((row) => {
    const slug = row.slug;
    if (slug !== 'express' && slug !== 'premium') return; // solo se admiten estos 2 slots hoy

    window.LAVADERO_SERVICES[slug] = {
      name: row.name || window.LAVADERO_SERVICES[slug].name,
      prices: {
        auto: row.price_auto ?? window.LAVADERO_SERVICES[slug].prices.auto,
        suv: row.price_suv ?? window.LAVADERO_SERVICES[slug].prices.suv,
        camioneta: row.price_camioneta ?? window.LAVADERO_SERVICES[slug].prices.camioneta,
      },
    };

    const cap = slug.charAt(0).toUpperCase() + slug.slice(1);
    setText(`serviceName${cap}`, row.name);
    setText(`wizardServiceName${cap}`, row.name);
    setText(`serviceDesc${cap}`, row.description);
    setImgSrc(`serviceImage${cap}`, row.image_url);
    setListItems(`serviceFeatures${cap}`, row.features);

    if (slug === 'premium') {
      if (row.highlight_text) {
        const el = document.getElementById('serviceHighlightPremium');
        if (el) el.textContent = row.highlight_text;
      }
      setText('serviceBadgePremium', row.badge_text);
    }

    // Nota de precio de la card de arriba: se arma con el menor precio (Auto) como anticipo.
    const priceNoteEl = document.getElementById(`servicePriceNote${cap}`);
    if (priceNoteEl && typeof row.price_auto === 'number') {
      priceNoteEl.textContent = `Desde $${row.price_auto.toLocaleString('es-AR')}, según tu vehículo y su estado.`;
    }
  });
}

function applySpecialServices(rows) {
  if (!Array.isArray(rows) || !rows.length) return;

  rows.forEach((row) => {
    const slug = row.slug;
    if (slug !== 'tapizados' && slug !== 'otros') return; // solo se admiten estos 2 slots hoy

    if (row.whatsapp_message) {
      if (slug === 'tapizados') window.LAVADERO_CONTACT.tapizadosMessage = row.whatsapp_message;
      if (slug === 'otros') window.LAVADERO_CONTACT.otrosMessage = row.whatsapp_message;
    }

    const cap = slug.charAt(0).toUpperCase() + slug.slice(1);
    setText(`specialTitle${cap}`, row.title);
    setText(`specialNote${cap}`, row.note);
    setText(`specialDesc${cap}`, row.description);
    if (Array.isArray(row.items) && row.items.length) {
      const el = document.getElementById(`specialItems${cap}`);
      if (el) el.innerHTML = row.items.map((text) => `<li>${text}</li>`).join('');
    }
  });
}

function applyGalleryWorks(rows) {
  if (!Array.isArray(rows) || !rows.length) return;
  const grid = document.getElementById('worksGrid');
  if (!grid) return;

  grid.innerHTML = rows
    .map(
      (row) => `
      <article class="work-card reveal" data-row-id="${row.id}">
        <div class="ba-slider" data-ba-slider>
          <span class="ba-label ba-label-before">Antes</span>
          <span class="ba-label ba-label-after">Después</span>
          <img class="ba-after" src="${row.image_after_url}" alt="${row.title} — después" loading="lazy">
          <div class="ba-before-wrap">
            <img src="${row.image_before_url}" alt="${row.title} — antes" loading="lazy">
          </div>
          <div class="ba-handle"></div>
        </div>
        <div class="work-caption">
          <h3>${row.title || ''}</h3>
          <p>${row.description || ''}</p>
        </div>
      </article>`
    )
    .join('');
}

function applyAboutPoints(rows) {
  if (!Array.isArray(rows) || !rows.length) return;
  const container = document.getElementById('aboutPoints');
  if (!container) return;

  container.innerHTML = rows
    .map((row) => {
      const iconSvg = ABOUT_ICON_PATHS[row.icon_key] || ABOUT_ICON_PATHS.users;
      return `
      <div class="about-point reveal" data-row-id="${row.id}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconSvg}</svg>
        <div>
          <h3>${row.title || ''}</h3>
          <p>${row.description || ''}</p>
        </div>
      </div>`;
    })
    .join('');
}

/* =========================================================
   Carga principal
   ========================================================= */
async function loadAndApplyContent() {
  if (!supabaseClient) return;

  const [settings, services, specials, works, points] = await Promise.all([
    fetchTable('site_settings', { onlyActive: false }),
    fetchTable('services', { order: 'display_order' }),
    fetchTable('special_services', { order: 'display_order' }),
    fetchTable('gallery_works', { order: 'display_order' }),
    fetchTable('about_points', { order: 'display_order', onlyActive: false }),
  ]);

  applySiteSettings(settings);
  applyServices(services);
  applySpecialServices(specials);
  applyGalleryWorks(works);
  applyAboutPoints(points);
}

// Otros scripts (script.js) esperan esta promesa antes de inicializar
// todo lo que depende del contenido (selector, precios, comparadores).
window.LavaderoContent = {
  ready: loadAndApplyContent().catch((err) => {
    console.warn('Lavadero: error inesperado cargando contenido de Supabase. Se usa el contenido de respaldo.', err);
  }),
};
