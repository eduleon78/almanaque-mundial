const STORAGE_KEY = 'almanaque_suscripcion_cache';

let estadoActual = {
  email: null,
  plan: 'free',
  nombrePlan: 'Edición Gratuita',
  estadoSuscripcion: 'libre',
  fechaVencimiento: null,
  incluyeEdicionFisica: false,
  capacidades: {
    fichasBase: true,
    comparadorMax: 2,
    seriesHistoricas: false,
    exportarCsvPdf: false,
    dossiersGeopoliticos: false
  }
};

let planesCatalogo = [];
const listeners = new Set();

function notificarCambio() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(estadoActual));
  } catch {
    // Ignorar si sessionStorage no está disponible
  }
  listeners.forEach((fn) => fn(estadoActual, planesCatalogo));
}

export function onSubscriptionChange(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function getCurrentSubscription() {
  return estadoActual;
}

export function isProOrAnnual(sub = estadoActual) {
  return sub.plan === 'pro' || sub.plan === 'anual';
}

async function requestSubscription(url, body = null) {
  const options = {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    }
  };

  if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.mensaje || `Error de suscripción (${response.status})`);
  }

  if (payload.suscripcion) {
    estadoActual = payload.suscripcion;
  }
  if (Array.isArray(payload.planes)) {
    planesCatalogo = payload.planes;
  }

  notificarCambio();
  return payload;
}

export async function syncSubscriptionState() {
  return requestSubscription('/suscripcion/estado');
}

export async function activatePlan(plan, email = '') {
  const limpio = String(email || '').trim();
  const body = limpio ? { plan, email: limpio } : { plan };
  return requestSubscription('/suscripcion/activar', body);
}

export async function cancelSubscription() {
  return requestSubscription('/suscripcion/cancelar', {});
}

export function renderSubscriptionBadge(targetEl, sub = estadoActual) {
  if (!targetEl) return;
  const esPro = isProOrAnnual(sub);
  targetEl.textContent = esPro ? sub.nombrePlan : 'Plan Free';
  targetEl.dataset.plan = sub.plan;
  targetEl.classList.toggle('badge--pro', esPro);
  targetEl.classList.toggle('badge--free', !esPro);
}

/**
 * Conecta botones [data-plan-activar], formulario de correo,
 * botón [data-plan-cancelar] y badges [data-plan-badge] en el DOM.
 */
export function bindSubscriptionUI({
  modalEl = null,
  statusContainerEl = null,
  onPlanUpdated = null
} = {}) {
  const setStatus = (msg, tipo = 'info') => {
    if (!statusContainerEl) return;
    statusContainerEl.textContent = msg;
    statusContainerEl.dataset.statusType = tipo;
  };

  const pintarBadges = (sub) => {
    document.querySelectorAll('[data-plan-badge]').forEach((el) => {
      renderSubscriptionBadge(el, sub);
    });
    document.querySelectorAll('[data-plan-card]').forEach((card) => {
      card.classList.toggle('is-active-plan', card.dataset.planCard === sub.plan);
    });
  };

  onSubscriptionChange((sub) => {
    pintarBadges(sub);
    if (typeof onPlanUpdated === 'function') {
      onPlanUpdated(sub);
    }
  });

  document.addEventListener('click', async (event) => {
    const btnActivar = event.target.closest('[data-plan-activar]');
    if (btnActivar) {
      event.preventDefault();
      const plan = btnActivar.dataset.planActivar;
      const emailInput =
        btnActivar.closest('form, .plan-card, .modal')?.querySelector('input[type="email"]') ||
        document.querySelector('#suscripcion-email');
      const email = emailInput ? emailInput.value : '';

      btnActivar.disabled = true;
      setStatus(`Activando plan ${plan.toUpperCase()}...`, 'loading');

      try {
        const res = await activatePlan(plan, email);
        setStatus(res.mensaje || 'Suscripción actualizada.', 'success');
        if (modalEl && modalEl.open) modalEl.close();
        if (modalEl) modalEl.classList.remove('is-open');
      } catch (err) {
        setStatus(err.message, 'error');
      } finally {
        btnActivar.disabled = false;
      }
      return;
    }

    const btnCancelar = event.target.closest('[data-plan-cancelar]');
    if (btnCancelar) {
      event.preventDefault();
      btnCancelar.disabled = true;
      setStatus('Cancelando suscripción...', 'loading');

      try {
        const res = await cancelSubscription();
        setStatus(res.mensaje || 'Has vuelto a la Edición Gratuita.', 'success');
      } catch (err) {
        setStatus(err.message, 'error');
      } finally {
        btnCancelar.disabled = false;
      }
    }
  });

  // Sincronización inicial silenciosa con la sesión del servidor
  syncSubscriptionState().catch(() => {
    pintarBadges(estadoActual);
  });
}