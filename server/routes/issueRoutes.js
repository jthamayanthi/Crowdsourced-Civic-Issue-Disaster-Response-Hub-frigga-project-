const router = require('express').Router();
const ctrl = require('../controllers/issueController');
const { protect, optionalAuth } = require('../middleware/auth');
const v = require('../middleware/validators');
const validate = require('../middleware/validate');

router.get('/stats', ctrl.stats);
router.get('/', optionalAuth, ctrl.listIssues);
router.post('/', protect, v.issueCreate, validate, ctrl.createIssue);
router.get('/:id', optionalAuth, v.mongoId, validate, ctrl.getIssue);
router.put('/:id', protect, v.issueUpdate, validate, ctrl.updateIssue);
router.delete('/:id', protect, v.mongoId, validate, ctrl.deleteIssue);
router.post('/:id/upvote', protect, v.mongoId, validate, ctrl.toggleUpvote);

module.exports = router;
