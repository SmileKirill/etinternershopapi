const express = require('express');
const categoryController = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getById);

router.post('/', authenticate, authorize('ADMIN'), categoryController.create);
router.put('/:id', authenticate, authorize('ADMIN'), categoryController.update);
router.delete('/:id', authenticate, authorize('ADMIN'), categoryController.remove);

module.exports = router;
