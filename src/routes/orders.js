const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/', orderController.create);
router.get('/my', orderController.getMyOrders);
router.get('/:id', orderController.getById);
router.patch('/:id/status', authorize('ADMIN'), orderController.updateStatus);

module.exports = router;
