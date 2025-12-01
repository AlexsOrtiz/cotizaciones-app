const express = require('express');
const router = express.Router();
const empresasController = require('../controllers/empresasController');

router.get('/grupos', empresasController.obtenerGrupos);
router.get('/entidades', empresasController.obtenerEntidades);
router.get('/grupos/:grupoId/consecutivo', empresasController.obtenerSiguienteConsecutivo);

module.exports = router;
