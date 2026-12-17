/* =========================================================
   LAVADERO LOS AROMOS — script.js
   =========================================================
   Datos de contacto y precios: vienen de Supabase (ver content.js).
   window.LAVADERO_CONTACT y window.LAVADERO_SERVICES ya están
   definidos (con contenido de respaldo) para cuando este archivo
   se ejecuta, así que siempre hay un valor válido para leer.
   ========================================================= */
const CONTACT = window.LAVADERO_CONTACT;

/** Abre WhatsApp con un mensaje predefinido. */
function buildWhatsAppUrl(message) {
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* =========================================================
   CATEGORÍAS DE VEHÍCULO — lo único que ve el cliente
   (fijas, no editables desde Supabase). El reconocimiento fino
   de marca+modelo (6 categorías internas) vive en
   vehicle-database.js; acá solo se usan para mostrar la
   etiqueta pública correcta. "Camioneta" y "Camioneta grande"
   son la MISMA etiqueta pública ("Camioneta") — la diferencia
   es solo interna, para calcular el precio.
   ========================================================= */
const VEHICLE_CATEGORIES = {
  auto: { label: 'Auto', emoji: '🚗' },
  suv: { label: 'SUV', emoji: '🚙' },
  camioneta: { label: 'Camioneta', emoji: '🛻' },
  utilitario: { label: 'Utilitario', emoji: '📦' },
  furgon: { label: 'Furgón', emoji: '🚚' },
};

/* Convierte una categoría interna (auto, suv, camioneta,
   camioneta_grande, utilitario, furgon) en la clave de
   VEHICLE_CATEGORIES correspondiente. */
function publicCategoryKey(internalCategory) {
  const label = window.INTERNAL_TO_PUBLIC_CATEGORY[internalCategory]; // 'Auto' | 'SUV' | 'Camioneta' | 'Utilitario' | 'Furgón'
  const entry = Object.entries(VEHICLE_CATEGORIES).find(([, v]) => v.label === label);
  return entry ? entry[0] : null;
}

function formatPrice(amount) {
  return `$${amount.toLocaleString('es-AR')}`;
}

/** Precio "desde", en el formato exigido en todo el sitio: "Desde $XX.XXX". */
function formatFromPrice(amount) {
  return `Desde ${formatPrice(amount)}`;
}

/* =========================================================
   PRECIOS — CENTRALIZADOS ACÁ, en un único lugar. No vienen de
   Supabase: para cambiarlos hay que editar esta tabla (ver
   vehicle-database.js para cómo se calcula la categoría interna
   a partir de la marca/modelo escrita por el cliente).
   ========================================================= */
const PRICING_TABLE = {
  // Escala v5 (17/12/2026). Express = completo − $10.000.
  // El precio final se confirma al recibir el vehículo, según su estado:
  // sucio +$5.000 · muy sucio +$10.000 · extremo +$20.000 · mascota +$5.000.
  express: { // Lavado de mantenimiento
    auto: 30000,
    auto_mediano: 35000,
    suv: 40000,
    camioneta: 45000,
    camioneta_grande: 55000,
    utilitario: 45000,
    furgon: 60000,
  },
  premium: { // Lavado completo
    auto: 40000,
    auto_mediano: 45000,
    suv: 50000,
    camioneta: 55000,
    camioneta_grande: 65000,
    utilitario: 55000,
    furgon: 70000,
  },
};

/** Precio del lavado de tapizados, por asiento. */
const TAPIZADOS_PRICE_PER_SEAT = 15000;

/** Precio "desde" para un servicio (slug: 'express' | 'premium') según la categoría interna del vehículo. */
function getPrice(servicioSlug, categoriaInterna) {
  if (!categoriaInterna) return null;
  const table = PRICING_TABLE[servicioSlug];
  if (!table) return null;
  const amount = table[categoriaInterna];
  return typeof amount === 'number' ? amount : null;
}

/** Nombre visible de un servicio a partir de su slug (sigue viniendo de Supabase). */
function getServiceName(servicioSlug) {
  const service = window.LAVADERO_SERVICES[servicioSlug];
  return service ? service.name : null;
}

/* Nota de precio de cada card de "Nuestros servicios" ("Desde $X...").
   Se arma acá, a partir de PRICING_TABLE (categoría "auto", la más
   económica), para que quede como único origen de precios de la página. */
function updateServiceCardPriceNotes() {
  const noteExpress = document.getElementById('servicePriceNoteExpress');
  const notePremium = document.getElementById('servicePriceNotePremium');
  if (noteExpress) noteExpress.textContent = `${formatFromPrice(PRICING_TABLE.express.auto)}, según tu vehículo y su estado.`;
  if (notePremium) notePremium.textContent = `${formatFromPrice(PRICING_TABLE.premium.auto)}, según tu vehículo y su estado.`;
}

async function bootLavaderoScript() {
  // Estos no dependen del contenido de Supabase: se activan de inmediato
  // para que el menú y la navegación funcionen aunque la carga tarde.
  initHeaderNav();
  initMobileMenu();
  initSmoothScroll();
  updateServiceCardPriceNotes();
  document.getElementById('footerYear').textContent = new Date().getFullYear();

  // Espera a que content.js termine de traer y aplicar los datos de
  // Supabase (o falle de forma segura) antes de armar el resto, que sí
  // depende de precios, textos y de la grilla de trabajos ya renderizada.
  if (window.LavaderoContent && window.LavaderoContent.ready) {
    await window.LavaderoContent.ready;
  }

  initGenericWhatsAppButtons();
  initSpecialWhatsAppButtons();
  initConfigurator();
  initServiceCardLinks();
  initBeforeAfterSliders();
  initRevealAnimations();
}

// En index.html este script se carga antes de DOMContentLoaded (comportamiento
// normal). En admin.html el contenido se inyecta dinámicamente después de que
// el documento ya está listo, así que si DOMContentLoaded ya pasó, arrancamos
// de inmediato en lugar de esperar un evento que nunca va a volver a disparar.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootLavaderoScript);
} else {
  bootLavaderoScript();
}

/* =========================================================
   CARDS DE SERVICIOS — llevan directo al selector
   ========================================================= */
function initServiceCardLinks() {
  const cards = document.querySelectorAll('.service-card[data-service]');
  if (!cards.length) return;

  cards.forEach((card) => {
    const activate = () => {
      // En modo edición del panel /admin, un clic sobre la card no debe
      // abrir el configurador — interferiría con el doble clic para editar.
      if (document.body.classList.contains('admin-edit-mode')) return;
      window.dispatchEvent(new CustomEvent('lavadero:preselect-service', { detail: card.dataset.service }));
    };
    card.addEventListener('click', activate);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });
}

/* =========================================================
   HEADER — sombra/estado al hacer scroll
   ========================================================= */
function initHeaderNav() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const onScroll = () => {
    if (window.scrollY > 12) {
      header.style.boxShadow = '0 8px 24px rgba(0,0,0,0.25)';
    } else {
      header.style.boxShadow = 'none';
    }
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* =========================================================
   MENÚ MOBILE
   ========================================================= */
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMobile');
  if (!toggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menú');
  };

  const openMenu = () => {
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Cerrar menú');
  };

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* =========================================================
   SCROLL SUAVE — navegación por anclas
   ========================================================= */
function initSmoothScroll() {
  const header = document.getElementById('site-header');
  const headerOffset = header ? header.offsetHeight : 0;

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId.length < 2 || !targetId.startsWith('#')) return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset + 1;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* =========================================================
   BOTONES DE WHATSAPP GENÉRICOS (header, hero, footer, flotante)
   ========================================================= */
function initGenericWhatsAppButtons() {
  document.querySelectorAll('.js-wa-generic').forEach((btn) => {
    btn.setAttribute('href', buildWhatsAppUrl(CONTACT.genericMessage));
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener');
  });
}

/* =========================================================
   BOTONES DE WHATSAPP — SERVICIOS ESPECIALES
   ========================================================= */
function initSpecialWhatsAppButtons() {
  document.querySelectorAll('.js-wa-tapizados').forEach((btn) => {
    btn.setAttribute('href', buildWhatsAppUrl(CONTACT.tapizadosMessage));
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener');
  });

  document.querySelectorAll('.js-wa-otros').forEach((btn) => {
    btn.setAttribute('href', buildWhatsAppUrl(CONTACT.otrosMessage));
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener');
  });
}

/* =========================================================
   CONFIGURADOR — wizard paso a paso hacia WhatsApp
   ========================================================= */
function initConfigurator() {
  const root = document.getElementById('configurador');
  if (!root) return;

  const state = {
    vehiculo: null,
    categoria: null, // etiqueta pública: 'Auto' | 'SUV' | 'Camioneta' | 'Utilitario' | 'Furgón' — la única que ve el cliente
    categoriaInterna: null, // categoría interna (auto, auto_mediano, suv, camioneta, camioneta_grande, utilitario, furgon) — solo para calcular precio
    servicio: null,
    fecha: null,
    necesidad: null,
    tapizados: null, // 'Sí' | 'No'
    tapizadosAsientos: null, // número de asientos (1-7), solo si tapizados === 'Sí'
  };
  let categoriaSource = null; // 'auto' | 'manual' — evita que la detección pise una elección manual
  let pendingServicePreselect = null;

  const stepLabels = {
    1: 'Vehículo',
    2: 'Servicio',
    3: 'Fecha',
    4: 'Necesidad',
    5: 'Tapizados',
    6: 'Revisá tu consulta',
  };
  const totalSteps = 6;
  let currentStep = 1;

  const steps = root.querySelectorAll('.wizard-step');
  const dots = root.querySelectorAll('.wizard-dot');
  const dotLines = root.querySelectorAll('.wizard-dot-line');
  const stepLabelEl = document.getElementById('wizardStepLabel');
  const datePickerWrap = document.getElementById('datePickerWrap');
  const customDateInput = document.getElementById('customDate');
  const dateHint = document.getElementById('dateHint');
  const waBtn = document.getElementById('configuratorWaBtn');

  const vehicleModelInput = document.getElementById('vehicleModel');
  const categoryDetect = document.getElementById('vehicleCategoryDetect');
  const categoryBadgeText = document.getElementById('vehicleCategoryBadgeText');
  const categoryChangeBtn = document.getElementById('vehicleCategoryChange');
  const categoryGrid = document.getElementById('categoryGrid');
  const priceExpressEl = document.getElementById('priceExpress');
  const pricePremiumEl = document.getElementById('pricePremium');

  const tapizadosSeatsWrap = document.getElementById('tapizadosSeatsWrap');
  const tapizadosPriceHint = document.getElementById('tapizadosPriceHint');
  const tapizadosAsientosGroup = root.querySelector('.option-grid[data-group="tapizadosAsientos"]');

  function formatDate(isoDate) {
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
  }

  // Precio del lavado de tapizados según los asientos elegidos (o null si
  // no aplica). Centralizado acá para no repetir la cuenta en 3 lugares.
  function tapizadosAmount() {
    if (state.tapizados !== 'Sí' || !state.tapizadosAsientos) return null;
    return TAPIZADOS_PRICE_PER_SEAT * state.tapizadosAsientos;
  }

  function totalAmount() {
    const servicio = getPrice(state.servicio, state.categoriaInterna) || 0;
    const tapizados = tapizadosAmount() || 0;
    const total = servicio + tapizados;
    return total > 0 ? total : null;
  }

  function buildMessage() {
    const amount = getPrice(state.servicio, state.categoriaInterna);
    const servicioNombre = getServiceName(state.servicio);
    const tapizAmount = tapizadosAmount();
    const total = totalAmount();

    let msg = 'Hola! Quiero consultar por un lavado.\n';
    msg += `🚗 Vehículo: ${state.vehiculo || state.categoria || 'a confirmar'}\n`;
    msg += `📋 Categoría: ${state.categoria || 'a confirmar'}\n`;
    msg += `✨ Servicio: ${servicioNombre || 'a confirmar'}\n`;
    msg += `💰 Precio: ${amount ? formatFromPrice(amount) : 'a confirmar'}\n`;
    msg += `📅 Fecha aproximada: ${state.fecha || 'a confirmar'}\n`;
    msg += `🧼 Necesidad: ${state.necesidad || 'a confirmar'}\n`;
    msg += `🪑 Lavado de tapizados: ${state.tapizados || 'a confirmar'}\n`;
    if (state.tapizados === 'Sí') {
      msg += `🔢 Cantidad de asientos: ${state.tapizadosAsientos || 'a confirmar'}\n`;
      msg += `💵 Precio tapizados: ${tapizAmount ? formatFromPrice(tapizAmount) : 'a confirmar'}\n`;
    }
    if (total) {
      msg += `🧾 Total estimado: ${formatFromPrice(total)}\n`;
    }
    msg += 'Quisiera consultar disponibilidad y precio final.';
    return msg;
  }

  function updateWaLink() {
    waBtn.setAttribute('href', buildWhatsAppUrl(buildMessage()));
    waBtn.setAttribute('target', '_blank');
    waBtn.setAttribute('rel', 'noopener');
  }

  function updateTapizadosPriceHint() {
    if (!tapizadosPriceHint) return;
    const amount = tapizadosAmount();
    if (amount) {
      tapizadosPriceHint.textContent = `Lavado de tapizados: ${formatFromPrice(amount)}`;
      tapizadosPriceHint.hidden = false;
    } else {
      tapizadosPriceHint.hidden = true;
    }
  }

  function updateSummaryDisplay() {
    const tapizRow = root.querySelector('[data-summary-row="tapizadosPrecio"]');
    if (tapizRow) tapizRow.hidden = state.tapizados !== 'Sí';

    root.querySelectorAll('[data-summary]').forEach((el) => {
      const key = el.dataset.summary;
      if (key === 'precio') {
        const amount = getPrice(state.servicio, state.categoriaInterna);
        el.textContent = amount ? formatFromPrice(amount) : '—';
      } else if (key === 'vehiculo') {
        el.textContent = state.vehiculo || state.categoria || '—';
      } else if (key === 'servicio') {
        el.textContent = getServiceName(state.servicio) || '—';
      } else if (key === 'tapizados') {
        if (!state.tapizados) el.textContent = '—';
        else if (state.tapizados === 'Sí') {
          const n = state.tapizadosAsientos;
          el.textContent = `Sí — ${n ? `${n} asiento${n === 1 ? '' : 's'}` : 'a confirmar'}`;
        } else {
          el.textContent = 'No';
        }
      } else if (key === 'tapizadosPrecio') {
        const amount = tapizadosAmount();
        el.textContent = amount ? formatFromPrice(amount) : '—';
      } else if (key === 'total') {
        const total = totalAmount();
        el.textContent = total ? formatFromPrice(total) : '—';
      } else {
        el.textContent = state[key] || '—';
      }
    });
    updateWaLink();
  }

  function updateServicePrices() {
    const expressAmount = getPrice('express', state.categoriaInterna);
    const premiumAmount = getPrice('premium', state.categoriaInterna);
    priceExpressEl.textContent = expressAmount
      ? `Ideal para mantenimiento habitual · ${formatFromPrice(expressAmount)}`
      : 'Ideal para mantenimiento habitual';
    pricePremiumEl.textContent = premiumAmount
      ? `Para una limpieza más completa y detallada · ${formatFromPrice(premiumAmount)}`
      : 'Para una limpieza más completa y detallada';
  }

  const STEP_VALIDITY_KEYS = { 1: 'categoria', 2: 'servicio', 3: 'fecha', 4: 'necesidad' };

  function isStepValid(n) {
    if (n === 5) {
      if (!state.tapizados) return false;
      if (state.tapizados === 'Sí') return Boolean(state.tapizadosAsientos);
      return true;
    }
    if (STEP_VALIDITY_KEYS[n]) return Boolean(state[STEP_VALIDITY_KEYS[n]]);
    return true;
  }

  function updateNextButtonForStep(n) {
    const stepEl = root.querySelector(`.wizard-step[data-step="${n}"]`);
    if (!stepEl) return;
    const nextBtn = stepEl.querySelector('.wizard-next');
    if (nextBtn) nextBtn.disabled = !isStepValid(n);
  }

  function updateProgressUI() {
    dots.forEach((dot) => {
      const n = Number(dot.dataset.dot);
      dot.classList.toggle('is-current', n === currentStep);
      dot.classList.toggle('is-done', n < currentStep);
    });
    dotLines.forEach((line, i) => {
      line.classList.toggle('is-done', i + 1 < currentStep);
    });
    stepLabelEl.textContent = `Paso ${currentStep} de ${totalSteps} · ${stepLabels[currentStep]}`;
  }

  function goToStep(n) {
    if (!Number.isInteger(n) || n < 1 || n > totalSteps) return;
    currentStep = n;

    if (n === 2) {
      applyPendingServicePreselect();
      updateServicePrices();
    }
    updateNextButtonForStep(n);

    steps.forEach((stepEl) => {
      const stepNum = Number(stepEl.dataset.step);
      if (stepNum === n) {
        stepEl.hidden = false;
        stepEl.classList.add('is-entering');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => stepEl.classList.remove('is-entering'));
        });
      } else {
        stepEl.hidden = true;
      }
    });

    if (n === totalSteps) updateSummaryDisplay();

    updateProgressUI();

    const rect = root.getBoundingClientRect();
    if (rect.top < 0) {
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const questionEl = root.querySelector(`.wizard-step[data-step="${n}"] .wizard-question`);
    if (questionEl) questionEl.focus({ preventScroll: true });
  }

  // Selección de opciones
  root.querySelectorAll('.option-grid[data-group]').forEach((group) => {
    const groupName = group.dataset.group;
    const buttons = group.querySelectorAll('.option-card');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const alreadySelected = btn.getAttribute('aria-pressed') === 'true';
        buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));

        if (alreadySelected) {
          state[groupName] = null;
        } else {
          btn.setAttribute('aria-pressed', 'true');
          state[groupName] = btn.dataset.value;
        }

        if (groupName === 'fecha') {
          const needsCustomDate = !alreadySelected && btn.dataset.customDate === 'true';
          datePickerWrap.hidden = !needsCustomDate;
          if (needsCustomDate) {
            state.fecha = null;
            if (dateHint) dateHint.hidden = false;
            customDateInput.focus();
          } else {
            customDateInput.value = '';
          }
        }

        if (groupName === 'categoria') {
          categoriaSource = alreadySelected ? null : 'manual';
          categoryDetect.hidden = true;
          // Al elegir la categoría a mano no sabemos si es la versión chica
          // o grande de ese grupo, así que se usa la intermedia por defecto.
          state.categoriaInterna = alreadySelected ? null : window.MANUAL_CATEGORY_DEFAULT[state.categoria];
        }

        if (groupName === 'tapizados') {
          const wantsTapizados = !alreadySelected && btn.dataset.value === 'Sí';
          if (tapizadosSeatsWrap) tapizadosSeatsWrap.hidden = !wantsTapizados;
          if (!wantsTapizados) {
            state.tapizadosAsientos = null;
            if (tapizadosAsientosGroup) {
              tapizadosAsientosGroup.querySelectorAll('.option-card').forEach((b) => b.setAttribute('aria-pressed', 'false'));
            }
          }
          updateTapizadosPriceHint();
        }

        if (groupName === 'tapizadosAsientos') {
          state.tapizadosAsientos = state.tapizadosAsientos ? Number(state.tapizadosAsientos) : null;
          updateTapizadosPriceHint();
        }

        updateNextButtonForStep(currentStep);
      });
    });
  });

  customDateInput.addEventListener('change', () => {
    if (customDateInput.value) {
      state.fecha = formatDate(customDateInput.value);
      if (dateHint) dateHint.hidden = true;
    } else {
      state.fecha = null;
      if (dateHint) dateHint.hidden = false;
    }
    updateNextButtonForStep(currentStep);
  });

  // Modelo de vehículo escrito por el cliente → detección automática de categoría.
  // "internalCategory" es una de las 5 categorías internas (auto_chico...camioneta_xl,
  // ver vehicle-database.js); acá se traduce a la etiqueta pública que ve el cliente.
  function setCategoriaFromDetection(internalCategory) {
    const publicKey = publicCategoryKey(internalCategory); // 'auto' | 'suv' | 'camioneta'
    const cat = VEHICLE_CATEGORIES[publicKey];
    state.categoria = cat.label;
    state.categoriaInterna = internalCategory;
    categoriaSource = 'auto';
    categoryBadgeText.textContent = `Categoría detectada: ${cat.emoji} ${cat.label}`;
    categoryDetect.hidden = false;
    categoryGrid.hidden = true;
    categoryGrid.querySelectorAll('.option-card').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.value === cat.label ? 'true' : 'false');
    });
    updateNextButtonForStep(currentStep);
  }

  function clearCategoriaDetection() {
    categoryDetect.hidden = true;
    if (categoriaSource !== 'manual') {
      state.categoria = null;
      state.categoriaInterna = null;
      categoryGrid.hidden = false;
      categoryGrid.querySelectorAll('.option-card').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    }
    updateNextButtonForStep(currentStep);
  }

  vehicleModelInput.addEventListener('input', () => {
    state.vehiculo = vehicleModelInput.value.trim();
    if (categoriaSource === 'manual') return;
    const { category } = window.classifyVehicleSize(vehicleModelInput.value);
    if (category) {
      setCategoriaFromDetection(category);
    } else {
      clearCategoriaDetection();
    }
  });

  categoryChangeBtn.addEventListener('click', () => {
    categoriaSource = 'manual';
    categoryDetect.hidden = true;
    categoryGrid.hidden = false;
  });

  // Al elegir un servicio desde las cards de "Nuestros servicios"
  function applyPendingServicePreselect() {
    if (!pendingServicePreselect) return;
    const group = root.querySelector('.option-grid[data-group="servicio"]');
    const btn = [...group.querySelectorAll('.option-card')].find((b) => b.dataset.value === pendingServicePreselect);
    if (btn) {
      group.querySelectorAll('.option-card').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      state.servicio = pendingServicePreselect;
    }
    pendingServicePreselect = null;
  }

  window.addEventListener('lavadero:preselect-service', (e) => {
    pendingServicePreselect = e.detail;
    goToStep(1);
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    vehicleModelInput.focus({ preventScroll: true });
  });

  // Navegación
  root.querySelectorAll('.wizard-next').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      goToStep(currentStep + 1);
    });
  });

  root.querySelectorAll('.wizard-back').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(currentStep - 1));
  });

  // ".wizard-edit" también se usa como estilo visual en el botón "Elegir
  // manualmente" del paso 1, que no tiene data-edit — ese no debe saltar
  // de paso, solo el botón "Editar" real del resumen (paso 5).
  root.querySelectorAll('.wizard-edit[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => goToStep(Number(btn.dataset.edit)));
  });

  goToStep(1);
}

/* =========================================================
   COMPARADOR ANTES / DESPUÉS (drag / touch)
   ========================================================= */
function initBeforeAfterSliders() {
  const sliders = document.querySelectorAll('[data-ba-slider]');

  sliders.forEach((slider) => {
    const beforeWrap = slider.querySelector('.ba-before-wrap');
    const handle = slider.querySelector('.ba-handle');
    let isDragging = false;

    const setPosition = (percentage) => {
      const clamped = Math.min(100, Math.max(0, percentage));
      beforeWrap.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
      handle.style.left = `${clamped}%`;
      slider.setAttribute('aria-valuenow', String(Math.round(clamped)));
    };

    const getPercentFromEvent = (clientX) => {
      const rect = slider.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    };

    const onMove = (clientX) => setPosition(getPercentFromEvent(clientX));

    slider.addEventListener('mousedown', (e) => {
      isDragging = true;
      onMove(e.clientX);
    });
    window.addEventListener('mousemove', (e) => {
      if (isDragging) onMove(e.clientX);
    });
    window.addEventListener('mouseup', () => { isDragging = false; });

    slider.addEventListener('touchstart', (e) => {
      isDragging = true;
      onMove(e.touches[0].clientX);
    }, { passive: true });
    slider.addEventListener('touchmove', (e) => {
      if (isDragging) onMove(e.touches[0].clientX);
    }, { passive: true });
    slider.addEventListener('touchend', () => { isDragging = false; });

    slider.addEventListener('keydown', (e) => {
      const rect = slider.getBoundingClientRect();
      const current = parseFloat(handle.style.left) || 50;
      if (e.key === 'ArrowLeft') setPosition(current - 5);
      if (e.key === 'ArrowRight') setPosition(current + 5);
    });
    slider.setAttribute('tabindex', '0');
    slider.setAttribute('role', 'slider');
    slider.setAttribute('aria-label', 'Comparador antes y después, deslizar para comparar');
    slider.setAttribute('aria-valuemin', '0');
    slider.setAttribute('aria-valuemax', '100');
    slider.setAttribute('aria-valuenow', '50');

    setPosition(50);
    window.addEventListener('resize', () => {
      const current = parseFloat(handle.style.left) || 50;
      setPosition(current);
    });

    initSliderHint(slider, beforeWrap, handle, setPosition);
  });
}

/* Pequeño gesto de sugerencia, una sola vez, para dejar en claro que
   el comparador se puede arrastrar. Se cancela con prefers-reduced-motion. */
function initSliderHint(slider, beforeWrap, handle, setPosition) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(slider);

        beforeWrap.style.transition = 'clip-path 0.5s ease';
        handle.style.transition = 'left 0.5s ease';
        setPosition(38);
        setTimeout(() => setPosition(50), 550);
        setTimeout(() => {
          beforeWrap.style.transition = '';
          handle.style.transition = '';
        }, 1100);
      });
    },
    { threshold: 0.6 }
  );

  observer.observe(slider);
}

/* =========================================================
   ANIMACIONES DE ENTRADA (fade-in sutil al hacer scroll)
   ========================================================= */
function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((el) => observer.observe(el));
}
