export class SubscriptionRequiredError extends Error {
  constructor(payload = {}) {
    super(payload.mensaje || 'Esta función requiere una suscripción activa.');
    this.name = 'SubscriptionRequiredError';
    this.status = 403;
    this.code = payload.error || 'SUSCRIPCION_REQUERIDA';
    this.upgradeUrl = payload.upgradeUrl || '/suscripcion';
  }
}

let activeSearchController = null;

async function parseJsonSafe(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    return {};
  }
  return response.json();
}

/**
 * Consulta /api/paises con filtros opcionales en servidor.
 * Devuelve { total, plan, data }.
 */
export async function fetchPaises(filtros = {}, { cancelPrevious = true } = {}) {
  if (cancelPrevious && activeSearchController) {
    activeSearchController.abort();
  }

  const controller = new AbortController();
  activeSearchController = controller;

  const params = new URLSearchParams();
  if (filtros.texto?.trim()) params.set('texto', filtros.texto.trim());
  if (filtros.region?.trim()) params.set('region', filtros.region.trim());
  if (filtros.clima?.trim()) params.set('clima', filtros.clima.trim());
  if (filtros.sistema?.trim()) params.set('sistema', filtros.sistema.trim());

  const queryString = params.toString();
  const url = queryString ? `/api/paises?${queryString}` : '/api/paises';

  try {
    const response = await fetch(url, {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
      signal: controller.signal
    });

    const payload = await parseJsonSafe(response);

    if (response.status === 403) {
      throw new SubscriptionRequiredError(payload);
    }

    if (!response.ok) {
      throw new Error(payload.mensaje || `Error al cargar países (${response.status})`);
    }

    return {
      total: payload.total ?? (Array.isArray(payload.data) ? payload.data.length : 0),
      plan: payload.plan || 'free',
      data: Array.isArray(payload.data) ? payload.data : []
    };
  } catch (err) {
    if (err.name === 'AbortError') {
      return null;
    }
    throw err;
  } finally {
    if (activeSearchController === controller) {
      activeSearchController = null;
    }
  }
}

/**
 * Solicita series históricas o datos premium protegidos por requirePlan().
 */
export async function fetchHistoricoPais(iso2) {
  if (!iso2) throw new Error('Código ISO2 requerido.');

  const response = await fetch(`/api/paises/${encodeURIComponent(iso2)}/historico`, {
    method: 'GET',
    credentials: 'same-origin',
    headers: { Accept: 'application/json' }
  });

  const payload = await parseJsonSafe(response);

  if (response.status === 403) {
    throw new SubscriptionRequiredError(payload);
  }

  if (!response.ok) {
    throw new Error(payload.mensaje || `Error al consultar histórico (${response.status})`);
  }

  return payload;
}

/**
 * Descarga CSV protegido (si luego agregas la ruta en api.routes.js).
 */
export async function descargarCsvPais(iso2) {
  const response = await fetch(`/api/paises/${encodeURIComponent(iso2)}/exportar.csv`, {
    method: 'GET',
    credentials: 'same-origin'
  });

  if (response.status === 403) {
    const payload = await parseJsonSafe(response);
    throw new SubscriptionRequiredError(payload);
  }

  if (!response.ok) {
    throw new Error(`No se pudo exportar el CSV (${response.status})`);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `almanaque-${iso2.toLowerCase()}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}