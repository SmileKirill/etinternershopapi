const express = require('express');
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', productController.getAll);
router.get('/:id', productController.getById);

router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  upload.single('image'),
  productController.create
);
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  upload.single('image'),
  productController.update
);
router.delete('/:id', authenticate, authorize('ADMIN'), productController.remove);

module.exports = router;
