const fs = require('fs').promises;
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'db', 'paises.json');

async function leerPaises() {
  const raw = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function aplicarFiltroPlan(pais, plan = 'free') {
  const esPro = plan === 'pro' || plan === 'anual';
  return {
    ...pais,
    premium: esPro
      ? pais.premium || {}
      : { bloqueado: true, requierePlan: 'pro' }
  };
}

async function buscarPaises({ texto = '', region = '', clima = '', sistema = '', plan = 'free' } = {}) {
  const paises = await leerPaises();
  const q = String(texto || '').trim().toLowerCase();

  return paises
    .filter((p) => {
      const matchTexto =
        !q ||
        (p.nombre || '').toLowerCase().includes(q) ||
        (p.geografia?.capital || '').toLowerCase().includes(q) ||
        (p.iso2 || '').toLowerCase().includes(q);
      const matchRegion = !region || p.region === region;
      const matchClima = !clima || (p.geografia?.climas || []).includes(clima);
      const matchSistema = !sistema || p.politica?.sistema === sistema;
      return matchTexto && matchRegion && matchClima && matchSistema;
    })
    .map((p) => aplicarFiltroPlan(p, plan));
}

module.exports = { leerPaises, buscarPaises, aplicarFiltroPlan };