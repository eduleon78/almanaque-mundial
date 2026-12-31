const express = require('express');
const router = express.Router();

const { requirePlan } = require('../middlewares/requirePlan.js');
const { exportarPaisCsv } = require('../controllers/almanaque.controller.js');
const { buscarPaises, leerPaises, aplicarFiltroPlan } = require('../services/paises.services.js');

router.get('/paises', async (req, res, next) => {
  try {
    const plan = req.session?.usuario?.plan || 'free';
    const datos = await buscarPaises({ ...req.query, plan });
    res.json({ total: datos.length, plan, data: datos });
  } catch (err) {
    next(err);
  }
});

// Endpoint protegido para series históricas
router.get('/paises/:iso2/historico', requirePlan(['pro', 'anual']), async (req, res, next) => {
  try {
    const paises = await leerPaises();
    const pais = paises.find((p) => p.iso2.toUpperCase() === req.params.iso2.toUpperCase());
    if (!pais) return res.status(404).json({ error: 'Pais no encontrado' });
    res.json(aplicarFiltroPlan(pais, 'pro').premium);
  } catch (err) {
    next(err);
  }
});

// Endpoint protegido para exportación CSV
router.get(
  '/paises/:iso2/exportar.csv',
  requirePlan(['pro', 'anual']),
  exportarPaisCsv
);

module.exports = router;