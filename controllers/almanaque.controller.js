const fs = require('fs').promises;
const path = require('path');
const { leerPaises, buscarPaises, aplicarFiltroPlan } = require('../services/paises.services.js');
const { construirEstadoSesion } = require('./suscription.controller.js');

const CATALOGOS_PATH = path.join(__dirname, '..', 'db', 'catalogos.json');

async function leerCatalogos(paises) {
  try {
    const raw = await fs.readFile(CATALOGOS_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;

    // Fallback automático si todavía no creaste db/catalogos.json
    const regiones = [...new Set(paises.map((p) => p.region).filter(Boolean))];
    const climas = [
      ...new Set(paises.flatMap((p) => p.geografia?.climas || []).filter(Boolean))
    ];
    const sistemas = [...new Set(paises.map((p) => p.politica?.sistema).filter(Boolean))];
    return { regiones, climas, sistemas };
  }
}

async function mostrarPortada(req, res, next) {
  try {
    const sub = construirEstadoSesion(req.session?.usuario);
    const paises = await buscarPaises({ ...req.query, plan: sub.plan });
    const catalogos = await leerCatalogos(paises);

    return res.render('index', {
      titulo: 'Almanaque Mundial — Edición Digital',
      catalogos,
      paises,
      totalPaises: paises.length,
      usuario: sub
    });
  } catch (err) {
    return next(err);
  }
}

async function mostrarFichaPais(req, res, next) {
  try {
    const sub = construirEstadoSesion(req.session?.usuario);
    const codigo = String(req.params.iso2 || '').toUpperCase();
    const paises = await leerPaises();
    const encontrado = paises.find((p) => String(p.iso2 || '').toUpperCase() === codigo);

    if (!encontrado) {
      return res.status(404).render('index', {
        titulo: 'País no encontrado — Almanaque Mundial',
        catalogos: await leerCatalogos(paises),
        paises: paises.map((p) => aplicarFiltroPlan(p, sub.plan)),
        totalPaises: paises.length,
        usuario: sub
      });
    }

    const pais = aplicarFiltroPlan(encontrado, sub.plan);

    return res.render('pais', {
      titulo: `${pais.nombre} — Almanaque Mundial`,
      pais,
      usuario: sub
    });
  } catch (err) {
    return next(err);
  }
}

function escaparCsv(valor) {
  if (valor === null || valor === undefined) return '';
  let texto = Array.isArray(valor) ? valor.join(' | ') : String(valor);
  if (/^[=+\-@\t\r]/.test(texto)) {
    texto = `'${texto}`;
  }
  const escapado = texto.replaceAll('"', '""');
  return `"${escapado}"`;
}

async function exportarPaisCsv(req, res) {
  try {
    const iso2 = String(req.params.iso2 || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(iso2)) {
      return res.status(400).json({ error: 'ISO2_INVALIDO', message: 'Código ISO2 inválido.' });
    }

    const paises = await leerPaises();
    const pais = paises.find((p) => String(p.iso2 || '').toUpperCase() === iso2);

    if (!pais) {
      return res.status(404).json({ error: 'PAIS_NO_ENCONTRADO', message: `No existe el país ${iso2}.` });
    }

    const geo = pais.geografia || {};
    const pol = pais.politica || {};
    const cul = pais.cultura || {};
    const dem = pais.demografia || {};
    const series = Array.isArray(pais.premium?.seriesHistoricas)
      ? pais.premium.seriesHistoricas
      : [];

    const lineas = [];

    // Fila resumen del país
    lineas.push([
      'tipo_registro',
      'iso2',
      'nombre',
      'nombre_oficial',
      'region',
      'capital',
      'climas',
      'superficie_km2',
      'huso_horario',
      'sistema_politico',
      'division_territorial',
      'idiomas',
      'poblacion_estimada',
      'urbanizacion_pct',
      'anio_historico',
      'poblacion_historica',
      'urbanizacion_historica_pct',
      'dossier_geopolitico'
    ].map(escaparCsv).join(','));

    if (series.length === 0) {
      lineas.push([
        'ficha',
        pais.iso2,
        pais.nombre,
        pais.nombreOficial || '',
        pais.region || '',
        geo.capital || '',
        geo.climas || [],
        geo.superficie_km2 ?? '',
        geo.husoHorario || '',
        pol.sistema || '',
        pol.division || '',
        cul.idiomas || [],
        dem.poblacionEstimada ?? '',
        dem.urbanizacionPct ?? '',
        '',
        '',
        '',
        pais.premium?.dossierGeopolitico || ''
      ].map(escaparCsv).join(','));
    } else {
      for (const fila of series) {
        lineas.push([
          'serie_historica',
          pais.iso2,
          pais.nombre,
          pais.nombreOficial || '',
          pais.region || '',
          geo.capital || '',
          geo.climas || [],
          geo.superficie_km2 ?? '',
          geo.husoHorario || '',
          pol.sistema || '',
          pol.division || '',
          cul.idiomas || [],
          dem.poblacionEstimada ?? '',
          dem.urbanizacionPct ?? '',
          fila.anio ?? '',
          fila.poblacion ?? '',
          fila.urbanizacionPct ?? '',
          pais.premium?.dossierGeopolitico || ''
        ].map(escaparCsv).join(','));
      }
    }

    const csv = `\uFEFF${lineas.join('\r\n')}`;
    const filename = `almanaque-${iso2.toLowerCase()}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(csv);
  } catch (err) {
    console.error('Error exportando CSV:', err);
    return res.status(500).json({ error: 'ERROR_EXPORT_CSV', message: 'No se pudo generar el CSV.' });
  }
}

module.exports = {
  mostrarPortada,
  mostrarFichaPais,
  exportarPaisCsv 
};