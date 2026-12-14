const prisma = require('../utils/prisma');
const { NotFoundError, BadRequestError } = require('../utils/errors');

async function getAll({ categoryId, search, minPrice, maxPrice, page = 1, limit = 12 } = {}) {
  const where = { isActive: true };

  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = minPrice;
    if (maxPrice !== undefined) where.price.lte = maxPrice;
  }

  const skip = (Math.max(1, page) - 1) * limit;
  const take = Math.min(50, Math.max(1, limit));

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      page: Number(page),
      limit: take,
      total,
      pages: Math.ceil(total / take) || 1,
    },
  };
}

async function getById(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });
  if (!product || !product.isActive) {
    throw new NotFoundError('Товар не найден');
  }
  return product;
}

async function create(data) {
  const { name, description, price, stock, categoryId, imageUrl } = data;
  if (!name || price === undefined) {
    throw new BadRequestError('Название и цена обязательны');
  }
  if (Number(price) < 0) {
    throw new BadRequestError('Цена не может быть отрицательной');
  }

  return prisma.product.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      price: Number(price),
      stock: Number(stock) || 0,
      categoryId: categoryId || null,
      imageUrl: imageUrl || null,
    },
    include: { category: { select: { id: true, name: true } } },
  });
}

async function update(id, data) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError('Товар не найден');
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name.trim();
  if (data.description !== undefined) updateData.description = data.description?.trim() || null;
  if (data.price !== undefined) {
    if (Number(data.price) < 0) throw new BadRequestError('Цена не может быть отрицательной');
    updateData.price = Number(data.price);
  }
  if (data.stock !== undefined) updateData.stock = Number(data.stock);
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId || null;
  if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
  if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

  return prisma.product.update({
    where: { id },
    data: updateData,
    include: { category: { select: { id: true, name: true } } },
  });
}

async function remove(id) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError('Товар не найден');
  }
  // Soft delete
  return prisma.product.update({
    where: { id },
    data: { isActive: false },
  });
}

module.exports = { getAll, getById, create, update, remove };
