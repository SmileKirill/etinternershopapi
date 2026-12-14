const prisma = require('../utils/prisma');
const { NotFoundError, BadRequestError } = require('../utils/errors');

async function getAll() {
  return prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });
}

async function getById(id) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { products: { where: { isActive: true } } },
  });
  if (!category) {
    throw new NotFoundError('Категория не найдена');
  }
  return category;
}

async function create({ name, description }) {
  if (!name || !name.trim()) {
    throw new BadRequestError('Название категории обязательно');
  }
  return prisma.category.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
    },
  });
}

async function update(id, { name, description }) {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError('Категория не найдена');
  }
  const data = {};
  if (name !== undefined) data.name = name.trim();
  if (description !== undefined) data.description = description?.trim() || null;
  return prisma.category.update({ where: { id }, data });
}

async function remove(id) {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    throw new NotFoundError('Категория не найдена');
  }
  await prisma.category.delete({ where: { id } });
  return { message: 'Категория удалена' };
}

module.exports = { getAll, getById, create, update, remove };
