const router = require('express').Router();
const ctrl = require('../controllers/alertController');
const { protect, requireAdmin } = require('../middleware/auth');
const v = require('../middleware/validators');
const validate = require('../middleware/validate');

router.get('/', ctrl.listAlerts);
router.post('/', protect, requireAdmin, v.alertCreate, validate, ctrl.createAlert);
router.put('/:id', protect, requireAdmin, v.alertUpdate, validate, ctrl.updateAlert);
router.delete('/:id', protect, requireAdmin, v.mongoId, validate, ctrl.deleteAlert);

module.exports = router;
