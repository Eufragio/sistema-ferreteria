const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/inventarioController');
const { verifyToken, requireAlmacen } = require('../middlewares/auth');

router.get('/stock', verifyToken, ctrl.getStock);
router.get('/movimientos', verifyToken, ctrl.getMovimientos);
router.post('/ajustar', verifyToken, requireAlmacen, ctrl.ajustarStock);

module.exports = router;
