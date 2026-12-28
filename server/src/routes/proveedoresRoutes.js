const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/proveedoresController');
const { verifyToken, requireAdmin, requireAlmacen } = require('../middlewares/auth');

router.get('/', verifyToken, ctrl.getAll);
router.post('/', verifyToken, requireAlmacen, ctrl.create);
router.put('/:id', verifyToken, requireAlmacen, ctrl.update);
router.delete('/:id', verifyToken, requireAdmin, ctrl.remove);

module.exports = router;
