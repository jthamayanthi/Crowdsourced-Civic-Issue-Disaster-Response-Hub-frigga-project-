const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const v = require('../middleware/validators');
const validate = require('../middleware/validate');

router.post('/register', v.register, validate, ctrl.register);
router.post('/login', v.login, validate, ctrl.login);
router.get('/me', protect, ctrl.me);

module.exports = router;
