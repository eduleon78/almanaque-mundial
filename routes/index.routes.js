const express = require('express');
const router = express.Router();

const {
  mostrarPortada,
  mostrarFichaPais
} = require('../controllers/almanaque.controller.js');

router.get('/', mostrarPortada);
router.get('/pais/:iso2', mostrarFichaPais);

module.exports = router;