const cartService = require('../services/cartService');

async function getCart(req, res, next) {
  try {
    const cart = await cartService.getCart(req.user.id);
    res.json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
}

async function addItem(req, res, next) {
  try {
    const { productId, quantity } = req.body;
    const item = await cartService.addItem(req.user.id, productId, quantity || 1);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const { quantity } = req.body;
    const item = await cartService.updateItem(req.user.id, req.params.productId, quantity);
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

async function removeItem(req, res, next) {
  try {
    const result = await cartService.removeItem(req.user.id, req.params.productId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function clearCart(req, res, next) {
  try {
    const result = await cartService.clearCart(req.user.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
