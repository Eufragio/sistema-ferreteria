const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/clientesController');
const { verifyToken, requireAdmin } = require('../middlewares/auth');

router.get('/', verifyToken, ctrl.getAll);
router.post('/', verifyToken, ctrl.create);
router.put('/:id', verifyToken, ctrl.update);
router.delete('/:id', verifyToken, requireAdmin, ctrl.remove);

module.exports = router;
