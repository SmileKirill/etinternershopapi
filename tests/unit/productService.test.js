jest.mock('../../src/utils/prisma', () => ({
  product: {
    findMany: jest.fn(),
    count: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
}));

const prisma = require('../../src/utils/prisma');
const productService = require('../../src/services/productService');
const { NotFoundError, BadRequestError } = require('../../src/utils/errors');

describe('productService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return products with pagination', async () => {
      prisma.product.findMany.mockResolvedValue([{ id: '1', name: 'P1' }]);
      prisma.product.count.mockResolvedValue(1);

      const result = await productService.getAll({ page: 1, limit: 12 });
      expect(result.products).toHaveLength(1);
      expect(result.pagination.total).toBe(1);
    });
  });

  describe('getById', () => {
    it('should throw if product not found', async () => {
      prisma.product.findUnique.mockResolvedValue(null);
      await expect(productService.getById('x')).rejects.toThrow(NotFoundError);
    });

    it('should throw if product inactive', async () => {
      prisma.product.findUnique.mockResolvedValue({ id: '1', isActive: false });
      await expect(productService.getById('1')).rejects.toThrow(NotFoundError);
    });

    it('should return product', async () => {
      prisma.product.findUnique.mockResolvedValue({ id: '1', name: 'P', isActive: true });
      const p = await productService.getById('1');
      expect(p.name).toBe('P');
    });
  });

  describe('create', () => {
    it('should throw if name or price missing', async () => {
      await expect(productService.create({})).rejects.toThrow(BadRequestError);
      await expect(productService.create({ name: 'P' })).rejects.toThrow(BadRequestError);
    });

    it('should throw if price negative', async () => {
      await expect(productService.create({ name: 'P', price: -1 })).rejects.toThrow(BadRequestError);
    });

    it('should create product', async () => {
      prisma.product.create.mockResolvedValue({ id: '1', name: 'P', price: 100 });
      const p = await productService.create({ name: 'P', price: 100 });
      expect(p.name).toBe('P');
    });
  });

  describe('update', () => {
    it('should throw if not found', async () => {
      prisma.product.findUnique.mockResolvedValue(null);
      await expect(productService.update('x', { name: 'N' })).rejects.toThrow(NotFoundError);
    });

    it('should update product', async () => {
      prisma.product.findUnique.mockResolvedValue({ id: '1' });
      prisma.product.update.mockResolvedValue({ id: '1', name: 'New' });
      const p = await productService.update('1', { name: 'New' });
      expect(p.name).toBe('New');
    });
  });

  describe('remove', () => {
    it('should soft-delete product', async () => {
      prisma.product.findUnique.mockResolvedValue({ id: '1' });
      prisma.product.update.mockResolvedValue({ id: '1', isActive: false });
      const p = await productService.remove('1');
      expect(p.isActive).toBe(false);
    });
  });
});
