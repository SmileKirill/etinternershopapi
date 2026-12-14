const productService = require('../services/productService');
const path = require('path');

async function getAll(req, res, next) {
  try {
    const { categoryId, search, minPrice, maxPrice, page, limit } = req.query;
    const result = await productService.getAll({
      categoryId,
      search,
      minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 12,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const product = await productService.getById(req.params.id);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.imageUrl = `/uploads/${req.file.filename}`;
    }
    const product = await productService.create(data);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.imageUrl = `/uploads/${req.file.filename}`;
    }
    const product = await productService.update(req.params.id, data);
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await productService.remove(req.params.id);
    res.json({ success: true, message: 'Товар удалён' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };
