const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mock prisma
jest.mock('../../src/utils/prisma', () => ({
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
}));

const prisma = require('../../src/utils/prisma');
const authService = require('../../src/services/authService');
const { BadRequestError, UnauthorizedError } = require('../../src/utils/errors');

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should throw if required fields missing', async () => {
      await expect(authService.register({})).rejects.toThrow(BadRequestError);
      await expect(authService.register({ email: 'a@b.c' })).rejects.toThrow(BadRequestError);
    });

    it('should throw if password too short', async () => {
      await expect(
        authService.register({ email: 'a@b.c', password: '123', name: 'Test' })
      ).rejects.toThrow(BadRequestError);
    });

    it('should throw if user already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: '1' });
      await expect(
        authService.register({ email: 'a@b.c', password: '123456', name: 'Test' })
      ).rejects.toThrow(BadRequestError);
    });

    it('should create user and return token', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: 'uuid-1',
        email: 'a@b.c',
        name: 'Test',
        role: 'USER',
        createdAt: new Date(),
      });

      const result = await authService.register({
        email: 'a@b.c',
        password: '123456',
        name: 'Test',
      });

      expect(result.user.email).toBe('a@b.c');
      expect(result.token).toBeDefined();
      expect(prisma.user.create).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should throw if email or password missing', async () => {
      await expect(authService.login({})).rejects.toThrow(BadRequestError);
    });

    it('should throw if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(
        authService.login({ email: 'a@b.c', password: '123456' })
      ).rejects.toThrow(UnauthorizedError);
    });

    it('should throw if password invalid', async () => {
      const hash = await bcrypt.hash('correct', 10);
      prisma.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'a@b.c',
        password: hash,
        name: 'Test',
        role: 'USER',
      });
      await expect(
        authService.login({ email: 'a@b.c', password: 'wrong' })
      ).rejects.toThrow(UnauthorizedError);
    });

    it('should return user and token on success', async () => {
      const hash = await bcrypt.hash('correct', 10);
      prisma.user.findUnique.mockResolvedValue({
        id: '1',
        email: 'a@b.c',
        password: hash,
        name: 'Test',
        role: 'USER',
      });
      const result = await authService.login({ email: 'a@b.c', password: 'correct' });
      expect(result.user.email).toBe('a@b.c');
      expect(result.token).toBeDefined();
    });
  });

  describe('generateToken', () => {
    it('should generate valid JWT', () => {
      const token = authService.generateToken('user-id-123');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      expect(decoded.userId).toBe('user-id-123');
    });
  });
});
