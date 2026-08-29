/* =========================================================
   LAVADERO LOS AROMOS — admin.js
   =========================================================
   Lógica del panel de edición (/admin.html). Este archivo NO
   se carga nunca desde index.html, así que nada de lo que hay
   acá (login, edición, subida de imágenes) existe para un
   visitante normal de la web pública.

   Qué hace:
   1) Verifica si hay sesión de Supabase Auth iniciada.
   2) Si no hay sesión, muestra el formulario de login.
   3) Si hay sesión, inyecta el contenido real de index.html
      dentro de esta página y lo deja "en vivo" (con menú,
      configurador, sliders, todo funcionando igual).
   4) Activa el modo edición: doble clic sobre un texto para
      editarlo, doble clic sobre una imagen para reemplazarla.
   ========================================================= */

const ADMIN_SUPABASE_URL = 'https://fxazyvarsyqwocdqnghz.supabase.co';
const ADMIN_SUPABASE_ANON_KEY = 'sb_publishable_10-Ghv0cJeNxGjL5PfJGWA_fGzNoNN4';

const sb = window.supabase.createClient(ADMIN_SUPABASE_URL, ADMIN_SUPABASE_ANON_KEY);
window.LavaderoSupabase = sb; // content.js reutiliza este mismo cliente en vez de crear otro

const gate = document.getElementById('adminLoginGate');
const loginForm = document.getElementById('adminLoginForm');
const loginError = document.getElementById('adminLoginError');
const loginSubmit = document.getElementById('adminLoginSubmit');
const adminBar = document.getElementById('adminBar');
const logoutBtn = document.getElementById('adminLogoutBtn');
const siteRoot = document.getElementById('siteRoot');

/* =========================================================
   Arranque: ¿ya hay sesión iniciada?
   ========================================================= */
init();

async function init() {
  const { data } = await sb.auth.getSession();
  if (data.session) {
    await unlock();
  } else {
    loginForm.addEventListener('submit', handleLogin);
  }
}

sb.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') location.reload();
});

async function handleLogin(e) {
  e.preventDefault();
  loginError.hidden = true;
  loginSubmit.disabled = true;
  loginSubmit.textContent = 'Ingresando…';

  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  const { error } = await sb.auth.signInWithPassword({ email, password });

  if (error) {
    loginError.textContent = 'Usuario o contraseña incorrectos.';
    loginError.hidden = false;
    loginSubmit.disabled = false;
    loginSubmit.textContent = 'Ingresar';
    return;
  }

  await unlock();
}

logoutBtn.addEventListener('click', async () => {
  await sb.auth.signOut();
});

/* =========================================================
   Desbloqueo: trae el contenido real de index.html, lo
   inyecta acá y arranca content.js + script.js + edición.
   ========================================================= */
async function unlock() {
  gate.remove();
  document.body.classList.remove('admin-locked');

  try {
    await loadSiteMarkup();
    await loadScript('vehicle-database.js');
    await loadScript('content.js');
    if (window.LavaderoContent && window.LavaderoContent.ready) {
      await window.LavaderoContent.ready;
    }
    await loadScript('script.js');
  } catch (err) {
    console.error('Lavadero admin: no se pudo cargar el contenido de la página.', err);
    siteRoot.innerHTML = '<p style="padding:40px;text-align:center;color:#fff;">No se pudo cargar el contenido de la página. Recargá la página para reintentar.</p>';
  }

  siteRoot.removeAttribute('aria-hidden');
  adminBar.hidden = false;
  document.body.classList.add('admin-edit-mode');

  initEditMode();
}

async function loadSiteMarkup() {
  const res = await fetch('index.html', { cache: 'no-store' });
  if (!res.ok) throw new Error('No se pudo leer index.html');
  const html = await res.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script').forEach((s) => s.remove());
  siteRoot.innerHTML = doc.body.innerHTML;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    document.body.appendChild(s);
  });
}

/* =========================================================
   Aviso de "sin guardar" — mismo criterio en toda la página
   ========================================================= */
let toastTimer;
function showToast(message, isError) {
  let toast = document.getElementById('lvToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'lvToast';
    toast.className = 'lv-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.toggle('lv-toast-error', !!isError);
  toast.classList.add('lv-toast-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('lv-toast-show'), 2500);
}

/* =========================================================
   Mapa de campos editables
   Cada entrada dice: qué elemento del DOM, en qué tabla y
   columna de Supabase se guarda, y con qué fila (match) hay
   que hacer el UPDATE.
   ========================================================= */
const SETTINGS_MATCH = { id: 1 };

const TEXT_FIELDS = [
  { id: 'heroTitle', table: 'site_settings', column: 'hero_title', match: SETTINGS_MATCH },
  { id: 'heroSubtitle', table: 'site_settings', column: 'hero_subtitle', match: SETTINGS_MATCH },
  { id: 'aboutTitle', table: 'site_settings', column: 'about_title', match: SETTINGS_MATCH },
  { id: 'aboutText', table: 'site_settings', column: 'about_text', match: SETTINGS_MATCH },
  { id: 'footerTagline', table: 'site_settings', column: 'footer_tagline', match: SETTINGS_MATCH },
  { id: 'locationAddress', table: 'site_settings', column: 'address', match: SETTINGS_MATCH, sync: ['footerAddressLink'] },
  { id: 'instagramLinkMain', table: 'site_settings', column: 'instagram_handle', match: SETTINGS_MATCH, sync: [{ id: 'footerInstagramLink', prefix: 'Instagram: ' }] },

  { id: 'serviceNameExpress', table: 'services', column: 'name', match: { slug: 'express' }, sync: ['wizardServiceNameExpress'] },
  { id: 'serviceDescExpress', table: 'services', column: 'description', match: { slug: 'express' } },
  { id: 'serviceNamePremium', table: 'services', column: 'name', match: { slug: 'premium' }, sync: ['wizardServiceNamePremium'] },
  { id: 'serviceDescPremium', table: 'services', column: 'description', match: { slug: 'premium' } },
  { id: 'serviceHighlightPremium', table: 'services', column: 'highlight_text', match: { slug: 'premium' } },
  { id: 'serviceBadgePremium', table: 'services', column: 'badge_text', match: { slug: 'premium' } },

  { id: 'specialTitleTapizados', table: 'special_services', column: 'title', match: { slug: 'tapizados' } },
  { id: 'specialNoteTapizados', table: 'special_services', column: 'note', match: { slug: 'tapizados' } },
  { id: 'specialDescTapizados', table: 'special_services', column: 'description', match: { slug: 'tapizados' } },
  { id: 'specialTitleOtros', table: 'special_services', column: 'title', match: { slug: 'otros' } },
  { id: 'specialNoteOtros', table: 'special_services', column: 'note', match: { slug: 'otros' } },
];

const LIST_FIELDS = [
  { id: 'serviceFeaturesExpress', table: 'services', column: 'features', match: { slug: 'express' } },
  { id: 'serviceFeaturesPremium', table: 'services', column: 'features', match: { slug: 'premium' } },
  { id: 'specialItemsOtros', table: 'special_services', column: 'items', match: { slug: 'otros' } },
];

const IMAGE_FIELDS = [
  { id: 'heroImage', table: 'site_settings', column: 'hero_image_url', match: SETTINGS_MATCH },
  { id: 'serviceImageExpress', table: 'services', column: 'image_url', match: { slug: 'express' } },
  { id: 'serviceImagePremium', table: 'services', column: 'image_url', match: { slug: 'premium' } },
];

const PRICE_FIELDS = [
  { id: 'servicePriceNoteExpress', table: 'services', match: { slug: 'express' }, columns: { auto: 'price_auto', suv: 'price_suv', camioneta: 'price_camioneta' } },
  { id: 'servicePriceNotePremium', table: 'services', match: { slug: 'premium' }, columns: { auto: 'price_auto', suv: 'price_suv', camioneta: 'price_camioneta' } },
];

const PHONE_FIELDS = [
  { id: 'whatsappNumberDisplay', table: 'site_settings', column: 'whatsapp_number', match: SETTINGS_MATCH, sync: ['footerWhatsappLink'] },
];

function initEditMode() {
  TEXT_FIELDS.forEach((f) => wireTextField(document.getElementById(f.id), f));
  LIST_FIELDS.forEach((f) => wireListField(document.getElementById(f.id), f));
  IMAGE_FIELDS.forEach((f) => wireImageField(document.getElementById(f.id), f));
  PRICE_FIELDS.forEach((f) => wirePriceField(document.getElementById(f.id), f));
  PHONE_FIELDS.forEach((f) => wirePhoneField(document.getElementById(f.id), f));

  document.querySelectorAll('#worksGrid > [data-row-id]').forEach((card) => {
    const match = { id: Number(card.dataset.rowId) };
    wireTextField(card.querySelector('.work-caption h3'), { table: 'gallery_works', column: 'title', match });
    wireTextField(card.querySelector('.work-caption p'), { table: 'gallery_works', column: 'description', match });
    wireImageField(card.querySelector('.ba-after'), { table: 'gallery_works', column: 'image_after_url', match });
    wireImageField(card.querySelector('.ba-before-wrap img'), { table: 'gallery_works', column: 'image_before_url', match });
  });

  document.querySelectorAll('#aboutPoints > [data-row-id]').forEach((point) => {
    const match = { id: Number(point.dataset.rowId) };
    wireTextField(point.querySelector('h3'), { table: 'about_points', column: 'title', match });
    wireTextField(point.querySelector('p'), { table: 'about_points', column: 'description', match });
  });
}

/* =========================================================
   Copia el mismo valor (o una versión con prefijo) hacia otros
   elementos que muestran el mismo dato en otra parte de la
   página (ej: la dirección se repite en Ubicación y en el pie).
   ========================================================= */
function applySync(sync, value) {
  if (!sync) return;
  sync.forEach((entry) => {
    const id = typeof entry === 'string' ? entry : entry.id;
    const prefix = typeof entry === 'string' ? '' : (entry.prefix || '');
    const other = document.getElementById(id);
    if (other) other.textContent = `${prefix}${value}`;
  });
}

/* =========================================================
   Edición de texto simple (contenteditable in-place)
   ========================================================= */
function wireTextField(el, field) {
  if (!el) return;
  el.classList.add('lv-editable');
  el.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    e.preventDefault();
    startTextEdit(el, field);
  });
}

function startTextEdit(el, field) {
  if (el.getAttribute('contenteditable') === 'true') return;
  const original = el.textContent;

  el.setAttribute('contenteditable', 'true');
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);

  const finish = async (save) => {
    el.removeEventListener('blur', onBlur);
    el.removeEventListener('keydown', onKeydown);
    el.setAttribute('contenteditable', 'false');

    if (!save) {
      el.textContent = original;
      return;
    }
    const newValue = el.textContent.trim();
    if (newValue === original.trim() || !newValue) {
      el.textContent = original;
      return;
    }
    el.classList.add('lv-saving');
    const { error } = await sb.from(field.table).update({ [field.column]: newValue }).match(field.match);
    el.classList.remove('lv-saving');
    if (error) {
      console.warn(error);
      el.textContent = original;
      showToast('No se pudo guardar el cambio.', true);
      return;
    }
    applySync(field.sync, newValue);
    showToast('Guardado ✓');
  };

  const onBlur = () => finish(true);
  const onKeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      el.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finish(false);
    }
  };

  el.addEventListener('blur', onBlur);
  el.addEventListener('keydown', onKeydown);
}

/* =========================================================
   Edición de listas (features / items) — textarea, una
   línea por ítem, guarda como array (jsonb).
   ========================================================= */
function wireListField(el, field) {
  if (!el) return;
  el.classList.add('lv-editable');
  el.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    e.preventDefault();
    startListEdit(el, field);
  });
}

function startListEdit(el, field) {
  if (el.dataset.editing) return;
  el.dataset.editing = 'true';

  const items = Array.from(el.querySelectorAll('li')).map((li) => {
    const clone = li.cloneNode(true);
    clone.querySelectorAll('svg').forEach((svg) => svg.remove());
    return clone.textContent.trim();
  });

  const wrapper = document.createElement('div');
  wrapper.className = 'lv-list-editor';
  wrapper.innerHTML = `
    <textarea rows="${Math.max(3, items.length)}"></textarea>
    <div class="lv-list-editor-actions">
      <button type="button" class="lv-btn-save">Guardar</button>
      <button type="button" class="lv-btn-cancel">Cancelar</button>
    </div>
  `;
  const textarea = wrapper.querySelector('textarea');
  textarea.value = items.join('\n');

  el.insertAdjacentElement('afterend', wrapper);
  el.style.display = 'none';
  textarea.focus();

  const cleanup = () => {
    wrapper.remove();
    el.style.display = '';
    delete el.dataset.editing;
  };

  wrapper.querySelector('.lv-btn-cancel').addEventListener('click', cleanup);
  wrapper.querySelector('.lv-btn-save').addEventListener('click', async () => {
    const newItems = textarea.value.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!newItems.length) {
      showToast('Tiene que haber al menos un ítem.', true);
      return;
    }
    const { error } = await sb.from(field.table).update({ [field.column]: newItems }).match(field.match);
    if (error) {
      console.warn(error);
      showToast('No se pudo guardar.', true);
      return;
    }
    const iconSvg = el.querySelector('li svg') ? el.querySelector('li svg').outerHTML : '';
    el.innerHTML = newItems.map((t) => (iconSvg ? `<li>${iconSvg}${t}</li>` : `<li>${t}</li>`)).join('');
    cleanup();
    showToast('Guardado ✓');
  });
}

/* =========================================================
   Edición de imágenes — sube el archivo a Supabase Storage
   y actualiza la columna con la nueva URL pública.
   ========================================================= */
let hiddenFileInput = null;
function getFileInput() {
  if (!hiddenFileInput) {
    hiddenFileInput = document.createElement('input');
    hiddenFileInput.type = 'file';
    hiddenFileInput.accept = 'image/*';
    hiddenFileInput.style.display = 'none';
    document.body.appendChild(hiddenFileInput);
  }
  return hiddenFileInput;
}

function wireImageField(el, field) {
  if (!el) return;
  el.classList.add('lv-editable-image');
  el.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    e.preventDefault();
    triggerImageUpload(el, field);
  });
}

function triggerImageUpload(imgEl, field) {
  const input = getFileInput();
  input.value = '';
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('El archivo tiene que ser una imagen.', true);
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast('La imagen es muy pesada (máximo 8MB).', true);
      return;
    }

    imgEl.classList.add('lv-saving');
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${field.table}/${field.column}-${Date.now()}.${ext}`;
      const { error: upErr } = await sb.storage.from('site-images').upload(path, file, { upsert: false, cacheControl: '3600' });
      if (upErr) throw upErr;

      const { data: pub } = sb.storage.from('site-images').getPublicUrl(path);
      const { error: dbErr } = await sb.from(field.table).update({ [field.column]: pub.publicUrl }).match(field.match);
      if (dbErr) throw dbErr;

      imgEl.src = pub.publicUrl;
      showToast('Imagen actualizada ✓');
    } catch (err) {
      console.warn(err);
      showToast('No se pudo subir la imagen.', true);
    } finally {
      imgEl.classList.remove('lv-saving');
    }
  };
  input.click();
}

/* =========================================================
   Edición de precios (los 3 valores del servicio a la vez)
   ========================================================= */
function wirePriceField(el, field) {
  if (!el) return;
  el.classList.add('lv-editable');
  el.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    e.preventDefault();
    startPriceEdit(el, field);
  });
}

async function startPriceEdit(el, field) {
  if (el.dataset.editing) return;
  el.dataset.editing = 'true';

  const { columns } = field;
  const { data, error } = await sb
    .from(field.table)
    .select(`${columns.auto},${columns.suv},${columns.camioneta}`)
    .match(field.match)
    .single();

  if (error || !data) {
    console.warn(error);
    showToast('No se pudieron cargar los precios.', true);
    delete el.dataset.editing;
    return;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'lv-price-editor';
  wrapper.innerHTML = `
    <label>Auto <input type="number" min="0" step="500" class="lv-price-auto"></label>
    <label>SUV <input type="number" min="0" step="500" class="lv-price-suv"></label>
    <label>Camioneta <input type="number" min="0" step="500" class="lv-price-camioneta"></label>
    <div class="lv-list-editor-actions">
      <button type="button" class="lv-btn-save">Guardar</button>
      <button type="button" class="lv-btn-cancel">Cancelar</button>
    </div>
  `;
  wrapper.querySelector('.lv-price-auto').value = data[columns.auto];
  wrapper.querySelector('.lv-price-suv').value = data[columns.suv];
  wrapper.querySelector('.lv-price-camioneta').value = data[columns.camioneta];

  el.insertAdjacentElement('afterend', wrapper);
  el.style.display = 'none';
  wrapper.querySelector('.lv-price-auto').focus();

  const cleanup = () => {
    wrapper.remove();
    el.style.display = '';
    delete el.dataset.editing;
  };

  wrapper.querySelector('.lv-btn-cancel').addEventListener('click', cleanup);
  wrapper.querySelector('.lv-btn-save').addEventListener('click', async () => {
    const auto = parseInt(wrapper.querySelector('.lv-price-auto').value, 10);
    const suv = parseInt(wrapper.querySelector('.lv-price-suv').value, 10);
    const camioneta = parseInt(wrapper.querySelector('.lv-price-camioneta').value, 10);
    if ([auto, suv, camioneta].some((n) => !Number.isFinite(n) || n < 0)) {
      showToast('Ingresá precios válidos.', true);
      return;
    }

    const payload = { [columns.auto]: auto, [columns.suv]: suv, [columns.camioneta]: camioneta };
    const { error: updErr } = await sb.from(field.table).update(payload).match(field.match);
    if (updErr) {
      console.warn(updErr);
      showToast('No se pudo guardar.', true);
      return;
    }

    el.textContent = `Desde $${auto.toLocaleString('es-AR')}, según tu vehículo y su estado.`;
    const slug = field.match.slug;
    if (slug && window.LAVADERO_SERVICES && window.LAVADERO_SERVICES[slug]) {
      window.LAVADERO_SERVICES[slug].prices = { auto, suv, camioneta };
    }
    cleanup();
    showToast('Precios actualizados ✓');
  });
}

/* =========================================================
   Edición del número de WhatsApp — un campo dedicado en vez de
   texto libre, porque este valor también arma el link real de
   WhatsApp: hay que guardarlo siempre en solo dígitos, sin que
   el cliente tenga que saber ese detalle.
   ========================================================= */
function wirePhoneField(el, field) {
  if (!el) return;
  el.classList.add('lv-editable');
  el.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    e.preventDefault();
    startPhoneEdit(el, field);
  });
}

function startPhoneEdit(el, field) {
  if (el.dataset.editing) return;
  el.dataset.editing = 'true';

  const currentDigits = (window.LAVADERO_CONTACT.whatsappNumber || '').replace(/\D/g, '');

  const wrapper = document.createElement('div');
  wrapper.className = 'lv-price-editor';
  wrapper.innerHTML = `
    <label>Número de WhatsApp (con código de país, solo números)
      <input type="tel" class="lv-phone-input" placeholder="5492494464725">
    </label>
    <div class="lv-list-editor-actions">
      <button type="button" class="lv-btn-save">Guardar</button>
      <button type="button" class="lv-btn-cancel">Cancelar</button>
    </div>
  `;
  wrapper.querySelector('.lv-phone-input').value = currentDigits;

  el.insertAdjacentElement('afterend', wrapper);
  el.style.display = 'none';
  wrapper.querySelector('.lv-phone-input').focus();

  const cleanup = () => {
    wrapper.remove();
    el.style.display = '';
    delete el.dataset.editing;
  };

  wrapper.querySelector('.lv-btn-cancel').addEventListener('click', cleanup);
  wrapper.querySelector('.lv-btn-save').addEventListener('click', async () => {
    const digits = wrapper.querySelector('.lv-phone-input').value.replace(/\D/g, '');
    if (digits.length < 10) {
      showToast('Ingresá el número completo, con código de país (ej: 5492494464725).', true);
      return;
    }

    const { error } = await sb.from(field.table).update({ [field.column]: digits }).match(field.match);
    if (error) {
      console.warn(error);
      showToast('No se pudo guardar.', true);
      return;
    }

    window.LAVADERO_CONTACT.whatsappNumber = digits;
    el.textContent = `+${digits}`;
    applySync(field.sync, `WhatsApp: +${digits}`);
    cleanup();
    showToast('Número actualizado ✓');
  });
}
