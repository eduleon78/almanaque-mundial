const express = require('express');
const router = express.Router();

const {
  mostrarSuscripcion,
  obtenerEstado,
  activarPlan,
  cancelarSuscripcion
} = require('../controllers/suscription.controller.js');

// Vista de planes y comparación Freemium vs Pro vs Anual
router.get('/', mostrarSuscripcion);

// Consulta JSON del estado actual en sesión (útil para el frontend ESM)
router.get('/estado', obtenerEstado);

// Activar o cambiar plan (simulación local; luego se enlaza a confirmación de pago)
router.post('/activar', activarPlan);

// Cancelar suscripción y regresar a free
router.post('/cancelar', cancelarSuscripcion);

module.exports = router;