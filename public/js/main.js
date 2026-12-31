import { fetchPaises, SubscriptionRequiredError } from './dataService.js';
import {
  bindSubscriptionUI,
  getCurrentSubscription,
  isProOrAnnual
} from './subscription.js';
import {
  abrirModalSuscripcion,
  actualizarResumenCatalogo,
  bindModalEvents,
  renderizarComparador,
  renderizarTarjetas
} from './ui.js';

const estadoApp = {
  paisesCache: [],
  seleccionComparador: [],
  hidratadoDesdeApi: false
};

function leerFiltrosActuales() {
  return {
    texto: document.getElementById('filtro-texto')?.value.trim() || '',
    region: document.getElementById('filtro-region')?.value.trim() || '',
    clima: document.getElementById('filtro-clima')?.value.trim() || '',
    sistema: document.getElementById('filtro-sistema')?.value.trim() || ''
  };
}

function hayFiltrosActivos(filtros) {
  return Boolean(filtros.texto || filtros.region || filtros.clima || filtros.sistema);
}

function sincronizarComparadorConPlan(sub) {
  const limite = sub.capacidades?.comparadorMax ?? (isProOrAnnual(sub) ? 4 : 2);
  if (estadoApp.seleccionComparador.length > limite) {
    estadoApp.seleccionComparador = estadoApp.seleccionComparador.slice(0, limite);
  }
  renderizarComparador(estadoApp.seleccionComparador, sub);
}

async function cargarCatalogo(filtros = {}, { reemplazarGrid = true } = {}) {
  try {
    const resultado = await fetchPaises(filtros);
    if (!resultado) return;

    const lista = Array.isArray(resultado.data) ? resultado.data : [];
    const sub = getCurrentSubscription();

    if (!hayFiltrosActivos(filtros)) {
      estadoApp.paisesCache = lista;
      estadoApp.hidratadoDesdeApi = true;
    }

    estadoApp.seleccionComparador = estadoApp.seleccionComparador.map(
      (item) => lista.find((p) => p.iso2 === item.iso2) || item
    );

    if (reemplazarGrid) {
      actualizarResumenCatalogo(resultado.total ?? lista.length, resultado.plan ?? sub.plan);
      renderizarTarjetas(
        lista,
        sub,
        estadoApp.seleccionComparador.map((p) => p.iso2)
      );
    }

    renderizarComparador(estadoApp.seleccionComparador, sub);
  } catch (err) {
    if (err instanceof SubscriptionRequiredError) {
      abrirModalSuscripcion(err.message);
      return;
    }
    console.error('Error cargando catálogo:', err);
  }
}

async function obtenerPaisParaComparar(codigo) {
  const enCache = estadoApp.paisesCache.find(
    (p) => String(p.iso2).toUpperCase() === codigo
  );
  if (enCache) return enCache;

  try {
    const res = await fetch(`/api/paises/${encodeURIComponent(codigo)}`, {
      headers: { Accept: 'application/json' }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.pais || data;
  } catch {
    return null;
  }
}

async function alternarPaisComparador(iso2) {
  const codigo = String(iso2 || '').toUpperCase();
  if (!codigo) return;

  const existeIdx = estadoApp.seleccionComparador.findIndex(
    (p) => String(p.iso2).toUpperCase() === codigo
  );

  if (existeIdx >= 0) {
    estadoApp.seleccionComparador.splice(existeIdx, 1);
  } else {
    const sub = getCurrentSubscription();
    const limite = sub.capacidades?.comparadorMax ?? (isProOrAnnual(sub) ? 4 : 2);

    if (estadoApp.seleccionComparador.length >= limite) {
      abrirModalSuscripcion(
        `Tu plan actual permite comparar hasta ${limite} países. Activa Pro o Anual para ampliar el comparador.`
      );
      return;
    }

    const pais = await obtenerPaisParaComparar(codigo);
    if (!pais) return;
    estadoApp.seleccionComparador.push(pais);
  }

  const sub = getCurrentSubscription();
  if (document.getElementById('paises-grid') && estadoApp.hidratadoDesdeApi) {
    renderizarTarjetas(
      estadoApp.paisesCache,
      sub,
      estadoApp.seleccionComparador.map((p) => p.iso2)
    );
  }
  renderizarComparador(estadoApp.seleccionComparador, sub);
}

function bindFiltros() {
  const form = document.getElementById('filtros-form');
  const inputTexto = document.getElementById('filtro-texto');
  const btnLimpiar = document.getElementById('btn-limpiar-filtros');

  let debounceId = null;
  const dispararBusqueda = () => {
    clearTimeout(debounceId);
    debounceId = setTimeout(() => {
      cargarCatalogo(leerFiltrosActuales(), { reemplazarGrid: true });
    }, 180);
  };

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    cargarCatalogo(leerFiltrosActuales(), { reemplazarGrid: true });
  });

  inputTexto?.addEventListener('input', dispararBusqueda);

  ['filtro-region', 'filtro-clima', 'filtro-sistema'].forEach((id) => {
    document.getElementById(id)?.addEventListener('change', () => {
      cargarCatalogo(leerFiltrosActuales(), { reemplazarGrid: true });
    });
  });

  btnLimpiar?.addEventListener('click', () => {
    form?.reset();
    if (estadoApp.paisesCache.length) {
      const sub = getCurrentSubscription();
      actualizarResumenCatalogo(estadoApp.paisesCache.length, sub.plan);
      renderizarTarjetas(
        estadoApp.paisesCache,
        sub,
        estadoApp.seleccionComparador.map((p) => p.iso2)
      );
    } else {
      cargarCatalogo({}, { reemplazarGrid: true });
    }
  });
}

function bindComparadorDelegado() {
  document.addEventListener('click', (event) => {
    const btnComparar = event.target.closest('[data-comparar-iso2]');
    if (btnComparar) {
      alternarPaisComparador(btnComparar.dataset.compararIso2);
      return;
    }

    const btnQuitar = event.target.closest('[data-quitar-comparador]');
    if (btnQuitar) {
      alternarPaisComparador(btnQuitar.dataset.quitarComparador);
      return;
    }

    if (event.target.closest('[data-limpiar-comparador]')) {
      estadoApp.seleccionComparador = [];
      const sub = getCurrentSubscription();
      if (document.getElementById('paises-grid') && estadoApp.hidratadoDesdeApi) {
        renderizarTarjetas(estadoApp.paisesCache, sub, []);
      }
      renderizarComparador([], sub);
    }
  });
}

function init() {
  bindModalEvents();
  bindFiltros();
  bindComparadorDelegado();

  bindSubscriptionUI({
    modalEl: document.getElementById('modal-suscripcion'),
    statusContainerEl: document.getElementById('suscripcion-estado-msg'),
    onPlanUpdated: (sub) => {
      sincronizarComparadorConPlan(sub);
      if (document.getElementById('paises-grid')) {
        cargarCatalogo(leerFiltrosActuales(), { reemplazarGrid: true });
      }
    }
  });

  if (document.getElementById('paises-grid')) {
    const filtrosIniciales = leerFiltrosActuales();
    const hayFiltros = hayFiltrosActivos(filtrosIniciales);
    // Conserva el HTML SSR al cargar sin filtros; solo hidrata caché en segundo plano
    cargarCatalogo(filtrosIniciales, { reemplazarGrid: hayFiltros });
  } else {
    renderizarComparador([], getCurrentSubscription());
  }
}

init();