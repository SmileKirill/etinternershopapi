const prisma = require('../utils/prisma');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../utils/errors');

async function createOrder(userId, { address, phone }) {
  if (!address || !address.trim()) {
    throw new BadRequestError('Адрес доставки обязателен');
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
  });

  if (!cartItems.length) {
    throw new BadRequestError('Корзина пуста');
  }

  // Check stock and calculate total
  let total = 0;
  const orderItemsData = [];

  for (const item of cartItems) {
    if (!item.product.isActive) {
      throw new BadRequestError(`Товар "${item.product.name}" больше не доступен`);
    }
    if (item.product.stock < item.quantity) {
      throw new BadRequestError(
        `Недостаточно товара "${item.product.name}" на складе (доступно: ${item.product.stock})`
      );
    }
    const price = Number(item.product.price);
    total += price * item.quantity;
    orderItemsData.push({
      productId: item.productId,
      quantity: item.quantity,
      price,
    });
  }

  const order = await prisma.$transaction(async (tx) => {
    // Decrease stock
    for (const item of cartItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    // Create order
    const newOrder = await tx.order.create({
      data: {
        userId,
        address: address.trim(),
        phone: phone?.trim() || null,
        total,
        status: 'PENDING',
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: {
            product: { select: { id: true, name: true, imageUrl: true } },
          },
        },
      },
    });

    // Clear cart
    await tx.cartItem.deleteMany({ where: { userId } });

    return newOrder;
  });

  return order;
}

async function getUserOrders(userId) {
  return prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, imageUrl: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

async function getOrderById(orderId, userId, isAdmin = false) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, imageUrl: true } },
        },
      },
      user: { select: { id: true, email: true, name: true } },
    },
  });

  if (!order) {
    throw new NotFoundError('Заказ не найден');
  }
  if (!isAdmin && order.userId !== userId) {
    throw new ForbiddenError('Нет доступа к этому заказу');
  }
  return order;
}

async function updateStatus(orderId, status) {
  const valid = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  if (!valid.includes(status)) {
    throw new BadRequestError(`Недопустимый статус. Допустимы: ${valid.join(', ')}`);
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new NotFoundError('Заказ не найден');
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: {
      items: {
        include: {
          product: { select: { id: true, name: true, imageUrl: true } },
        },
      },
    },
  });
}

module.exports = { createOrder, getUserOrders, getOrderById, updateStatus };
