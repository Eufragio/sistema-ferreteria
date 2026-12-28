const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ventasController');
const { verifyToken, requireAdmin } = require('../middlewares/auth');

router.get('/', verifyToken, ctrl.getAll);
router.get('/:id', verifyToken, ctrl.getOne);
router.post('/', verifyToken, ctrl.create);
router.put('/:id/anular', verifyToken, requireAdmin, ctrl.anular);

module.exports = router;
