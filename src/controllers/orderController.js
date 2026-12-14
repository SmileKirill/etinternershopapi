const orderService = require('../services/orderService');

async function create(req, res, next) {
  try {
    const order = await orderService.createOrder(req.user.id, req.body);
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const orders = await orderService.getUserOrders(req.user.id);
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const isAdmin = req.user.role === 'ADMIN';
    const order = await orderService.getOrderById(req.params.id, req.user.id, isAdmin);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    const order = await orderService.updateStatus(req.params.id, req.body.status);
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

module.exports = { create, getMyOrders, getById, updateStatus };
