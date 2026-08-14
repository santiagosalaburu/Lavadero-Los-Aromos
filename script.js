/* =========================================================
   LAVADERO LOS AROMOS — script.js
   =========================================================
   Datos de contacto — modificar acá si cambian
   ========================================================= */
const CONTACT = {
  whatsappNumber: '5492494464725', // formato internacional sin "+" ni espacios
};

const WA_BASE_URL = `https://wa.me/${CONTACT.whatsappNumber}`;

/** Abre WhatsApp con un mensaje predefinido. */
function buildWhatsAppUrl(message) {
  return `${WA_BASE_URL}?text=${encodeURIComponent(message)}`;
}

document.addEventListener('DOMContentLoaded', () => {
  initHeaderNav();
  initMobileMenu();
  initSmoothScroll();
  initGenericWhatsAppButtons();
  initSpecialWhatsAppButtons();
  initConfigurator();
  initBeforeAfterSliders();
  initRevealAnimations();
  document.getElementById('footerYear').textContent = new Date().getFullYear();
});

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
  const message = 'Hola, quiero consultar por un lavado. ¿Me pasan disponibilidad y precio?';
  document.querySelectorAll('.js-wa-generic').forEach((btn) => {
    btn.setAttribute('href', buildWhatsAppUrl(message));
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener');
  });
}

/* =========================================================
   BOTONES DE WHATSAPP — SERVICIOS ESPECIALES
   ========================================================= */
function initSpecialWhatsAppButtons() {
  const tapizadosMsg =
    'Hola, quiero consultar por el lavado de tapizados. Quisiera saber precio y disponibilidad según el estado de mis asientos.';
  const otrosMsg =
    'Hola, quiero consultar por un trabajo especial (sillones, alfombras u otro). ¿Me pasan más información?';

  document.querySelectorAll('.js-wa-tapizados').forEach((btn) => {
    btn.setAttribute('href', buildWhatsAppUrl(tapizadosMsg));
    btn.setAttribute('target', '_blank');
    btn.setAttribute('rel', 'noopener');
  });

  document.querySelectorAll('.js-wa-otros').forEach((btn) => {
    btn.setAttribute('href', buildWhatsAppUrl(otrosMsg));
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
    servicio: null,
    fecha: null,
    necesidad: null,
  };

  const stepOrder = ['vehiculo', 'servicio', 'fecha', 'necesidad'];
  const stepLabels = {
    1: 'Vehículo',
    2: 'Servicio',
    3: 'Fecha',
    4: 'Necesidad',
    5: 'Revisá tu consulta',
  };
  const totalSteps = 5;
  let currentStep = 1;

  const steps = root.querySelectorAll('.wizard-step');
  const dots = root.querySelectorAll('.wizard-dot');
  const dotLines = root.querySelectorAll('.wizard-dot-line');
  const stepLabelEl = document.getElementById('wizardStepLabel');
  const datePickerWrap = document.getElementById('datePickerWrap');
  const customDateInput = document.getElementById('customDate');
  const dateHint = document.getElementById('dateHint');
  const waBtn = document.getElementById('configuratorWaBtn');

  function formatDate(isoDate) {
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
  }

  function buildMessage() {
    let msg = 'Hola, quiero consultar por un lavado.\n';
    msg += `🚗 Vehículo: ${state.vehiculo || 'a confirmar'}\n`;
    msg += `✨ Servicio: ${state.servicio || 'a confirmar'}\n`;
    msg += `📅 Fecha aproximada: ${state.fecha || 'a confirmar'}\n`;
    msg += `🧽 Necesidad: ${state.necesidad || 'a confirmar'}\n`;
    msg += 'Quisiera consultar disponibilidad y precio.';
    return msg;
  }

  function updateWaLink() {
    waBtn.setAttribute('href', buildWhatsAppUrl(buildMessage()));
    waBtn.setAttribute('target', '_blank');
    waBtn.setAttribute('rel', 'noopener');
  }

  function updateSummaryDisplay() {
    root.querySelectorAll('[data-summary]').forEach((el) => {
      const key = el.dataset.summary;
      el.textContent = state[key] || '—';
    });
    updateWaLink();
  }

  function isStepValid(n) {
    if (n >= 1 && n <= 4) return Boolean(state[stepOrder[n - 1]]);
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
    if (n < 1 || n > totalSteps) return;
    currentStep = n;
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

  root.querySelectorAll('.wizard-edit').forEach((btn) => {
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
