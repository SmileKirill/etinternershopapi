const prisma = require('../utils/prisma');
const { NotFoundError, BadRequestError } = require('../utils/errors');

async function getCart(userId) {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          imageUrl: true,
          stock: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const total = items.reduce((sum, item) => {
    if (item.product.isActive) {
      return sum + Number(item.product.price) * item.quantity;
    }
    return sum;
  }, 0);

  return { items, total: Math.round(total * 100) / 100 };
}

async function addItem(userId, productId, quantity = 1) {
  if (quantity < 1) {
    throw new BadRequestError('Количество должно быть не меньше 1');
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) {
    throw new NotFoundError('Товар не найден');
  }
  if (product.stock < quantity) {
    throw new BadRequestError('Недостаточно товара на складе');
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    const newQty = existing.quantity + quantity;
    if (product.stock < newQty) {
      throw new BadRequestError('Недостаточно товара на складе');
    }
    return prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
      include: { product: true },
    });
  }

  return prisma.cartItem.create({
    data: { userId, productId, quantity },
    include: { product: true },
  });
}

async function updateItem(userId, productId, quantity) {
  if (quantity < 1) {
    throw new BadRequestError('Количество должно быть не меньше 1');
  }

  const item = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
    include: { product: true },
  });
  if (!item) {
    throw new NotFoundError('Товар не найден в корзине');
  }
  if (item.product.stock < quantity) {
    throw new BadRequestError('Недостаточно товара на складе');
  }

  return prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity },
    include: { product: true },
  });
}

async function removeItem(userId, productId) {
  const item = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });
  if (!item) {
    throw new NotFoundError('Товар не найден в корзине');
  }
  await prisma.cartItem.delete({ where: { id: item.id } });
  return { message: 'Товар удалён из корзины' };
}

async function clearCart(userId) {
  await prisma.cartItem.deleteMany({ where: { userId } });
  return { message: 'Корзина очищена' };
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
