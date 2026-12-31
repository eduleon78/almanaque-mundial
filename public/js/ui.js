export function banderaUrl(iso2, size = 'w40') {
  const iso = String(iso2 || '').trim().toLowerCase();
  if (!iso) return '';
  return `https://flagcdn.com/${size}/${iso}.png`;
}

function crearBanderaImgHtml(iso2, nombre) {
  const isoLower = String(iso2 || '').trim().toLowerCase();
  const isoUpper = escapeHtml(String(iso2 || '').trim().toUpperCase() || '--');
  const alt = escapeHtml(`Bandera de ${nombre || isoUpper}`);

  if (!isoLower) {
    return `<span class="country-flag-fallback">${isoUpper}</span>`;
  }

  const src = banderaUrl(isoLower, 'w40');
  const srcset = `${banderaUrl(isoLower, 'w80')} 2x`;

  return `
    <img
      class="country-flag"
      src="${src}"
      srcset="${srcset}"
      alt="${alt}"
      width="28"
      height="20"
      loading="eager"
      onerror="this.replaceWith(Object.assign(document.createElement('span'), { className: 'country-flag-fallback', textContent: '${isoUpper}' }))"
    >
  `;
}

export function renderizarTarjetas(paises = [], suscripcion = null, seleccionadosIso2 = []) {
  const grid = document.getElementById('paises-grid');
  if (!grid) return;

  const sub = suscripcion || { plan: 'free' };
  const esPro = isProOrAnnual(sub);
  const setSeleccionados = new Set(seleccionadosIso2.map((c) => String(c).toUpperCase()));

  if (!Array.isArray(paises) || paises.length === 0) {
    grid.innerHTML = '<p class="empty-state">No se encontraron países con esos filtros.</p>';
    return;
  }

  grid.innerHTML = paises
    .map((pais) => {
      const iso2 = escapeHtml(pais.iso2 || '');
      const nombre = escapeHtml(pais.nombre || 'País sin nombre');
      const capital = escapeHtml(pais.geografia?.capital || '—');
      const sistema = escapeHtml(pais.politica?.sistema || '—');
      const bloqueado = Boolean(pais.premium?.bloqueado) && !esPro;
      const estaComparando = setSeleccionados.has(String(pais.iso2 || '').toUpperCase());

      return `
        <article class="country-card ${estaComparando ? 'is-comparing' : ''}" data-iso2="${iso2}">
          <div class="country-card__top">
            <div class="country-card__identity">
              ${crearBanderaImgHtml(pais.iso2, pais.nombre)}
              <span class="country-card__iso">${iso2}</span>
            </div>
            ${
              bloqueado
                ? '<span class="tag tag--locked">Pro</span>'
                : '<span class="tag tag--open">Completo</span>'
            }
          </div>
          <h3 class="country-card__title">
            <a href="/pais/${encodeURIComponent(pais.iso2 || '')}">${nombre}</a>
          </h3>
          <p class="country-card__capital">Capital: ${capital}</p>
          <p class="country-card__meta">Sistema: ${sistema}</p>
          <div class="country-card__actions">
            <a class="btn btn--sm btn--navy" href="/pais/${encodeURIComponent(pais.iso2 || '')}">Abrir ficha</a>
            <button
              class="btn btn--sm ${estaComparando ? 'btn--gold' : 'btn--outline'}"
              type="button"
              data-comparar-iso2="${iso2}"
            >
              ${estaComparando ? 'Quitar' : 'Comparar'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}