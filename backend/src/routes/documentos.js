const express = require('express');
const router = express.Router();
const documentosController = require('../controllers/documentosController');

router.post('/', documentosController.crearDocumento);
router.get('/', documentosController.listarDocumentos);
router.get('/buscar', documentosController.buscarPorConsecutivo);
router.get('/convertir', documentosController.convertirNumeroALetras);
router.get('/cuentas-cobro', documentosController.listarCuentasCobro);
router.get('/:id', documentosController.obtenerDocumento);
router.put('/:id', documentosController.actualizarDocumento);
router.put('/:id/pago', documentosController.actualizarEstadoPago);
router.put('/:id/enviado', documentosController.marcarEnviado);

module.exports = router;
