jest.mock('../../src/utils/prisma', () => ({
  cartItem: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
  },
  product: {
    findUnique: jest.fn(),
  },
}));

const prisma = require('../../src/utils/prisma');
const cartService = require('../../src/services/cartService');
const { NotFoundError, BadRequestError } = require('../../src/utils/errors');

describe('cartService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCart', () => {
    it('should return items and total', async () => {
      prisma.cartItem.findMany.mockResolvedValue([
        {
          quantity: 2,
          product: { price: 100, isActive: true },
        },
      ]);
      const cart = await cartService.getCart('user1');
      expect(cart.total).toBe(200);
    });
  });

  describe('addItem', () => {
    it('should throw if quantity < 1', async () => {
      await expect(cartService.addItem('u', 'p', 0)).rejects.toThrow(BadRequestError);
    });

    it('should throw if product not found', async () => {
      prisma.product.findUnique.mockResolvedValue(null);
      await expect(cartService.addItem('u', 'p', 1)).rejects.toThrow(NotFoundError);
    });

    it('should throw if insufficient stock', async () => {
      prisma.product.findUnique.mockResolvedValue({ id: 'p', isActive: true, stock: 1 });
      await expect(cartService.addItem('u', 'p', 5)).rejects.toThrow(BadRequestError);
    });

    it('should create new cart item', async () => {
      prisma.product.findUnique.mockResolvedValue({ id: 'p', isActive: true, stock: 10 });
      prisma.cartItem.findUnique.mockResolvedValue(null);
      prisma.cartItem.create.mockResolvedValue({ id: 'c1', quantity: 1 });
      const item = await cartService.addItem('u', 'p', 1);
      expect(item.quantity).toBe(1);
    });
  });

  describe('updateItem', () => {
    it('should throw if item not in cart', async () => {
      prisma.cartItem.findUnique.mockResolvedValue(null);
      await expect(cartService.updateItem('u', 'p', 2)).rejects.toThrow(NotFoundError);
    });
  });

  describe('removeItem', () => {
    it('should delete item', async () => {
      prisma.cartItem.findUnique.mockResolvedValue({ id: 'c1' });
      prisma.cartItem.delete.mockResolvedValue({});
      const result = await cartService.removeItem('u', 'p');
      expect(result.message).toBeDefined();
    });
  });

  describe('clearCart', () => {
    it('should clear all items', async () => {
      prisma.cartItem.deleteMany.mockResolvedValue({ count: 3 });
      const result = await cartService.clearCart('u');
      expect(result.message).toBeDefined();
    });
  });
});
