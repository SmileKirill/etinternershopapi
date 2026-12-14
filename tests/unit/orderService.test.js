jest.mock('../../src/utils/prisma', () => ({
  cartItem: {
    findMany: jest.fn(),
  },
  order: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  product: {
    update: jest.fn(),
  },
  $transaction: jest.fn((fn) => fn({
    product: { update: jest.fn() },
    order: {
      create: jest.fn().mockResolvedValue({
        id: 'o1',
        total: 200,
        items: [],
      }),
    },
    cartItem: { deleteMany: jest.fn() },
  })),
}));

const prisma = require('../../src/utils/prisma');
const orderService = require('../../src/services/orderService');
const { BadRequestError, NotFoundError, ForbiddenError } = require('../../src/utils/errors');

describe('orderService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrder', () => {
    it('should throw if address missing', async () => {
      await expect(orderService.createOrder('u', {})).rejects.toThrow(BadRequestError);
    });

    it('should throw if cart empty', async () => {
      prisma.cartItem.findMany.mockResolvedValue([]);
      await expect(orderService.createOrder('u', { address: 'Addr' })).rejects.toThrow(BadRequestError);
    });

    it('should create order from cart', async () => {
      prisma.cartItem.findMany.mockResolvedValue([
        {
          productId: 'p1',
          quantity: 2,
          product: { id: 'p1', name: 'P', price: 100, stock: 10, isActive: true },
        },
      ]);
      const order = await orderService.createOrder('u', { address: 'Test Addr' });
      expect(order.id).toBe('o1');
    });
  });

  describe('getOrderById', () => {
    it('should throw if not found', async () => {
      prisma.order.findUnique.mockResolvedValue(null);
      await expect(orderService.getOrderById('x', 'u')).rejects.toThrow(NotFoundError);
    });

    it('should throw if not owner and not admin', async () => {
      prisma.order.findUnique.mockResolvedValue({ id: 'o1', userId: 'other' });
      await expect(orderService.getOrderById('o1', 'u', false)).rejects.toThrow(ForbiddenError);
    });
  });

  describe('updateStatus', () => {
    it('should throw on invalid status', async () => {
      await expect(orderService.updateStatus('o1', 'INVALID')).rejects.toThrow(BadRequestError);
    });

    it('should update status', async () => {
      prisma.order.findUnique.mockResolvedValue({ id: 'o1' });
      prisma.order.update.mockResolvedValue({ id: 'o1', status: 'CONFIRMED' });
      const order = await orderService.updateStatus('o1', 'CONFIRMED');
      expect(order.status).toBe('CONFIRMED');
    });
  });
});
