const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const config = require('../config');
const { BadRequestError, UnauthorizedError } = require('../utils/errors');

async function register({ email, password, name }) {
  if (!email || !password || !name) {
    throw new BadRequestError('Email, пароль и имя обязательны');
  }
  if (password.length < 6) {
    throw new BadRequestError('Пароль должен быть не короче 6 символов');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new BadRequestError('Пользователь с таким email уже существует');
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase().trim(),
      password: hashed,
      name: name.trim(),
      role: 'USER',
    },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  const token = generateToken(user.id);
  return { user, token };
}

async function login({ email, password }) {
  if (!email || !password) {
    throw new BadRequestError('Email и пароль обязательны');
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  });

  if (!user) {
    throw new UnauthorizedError('Неверный email или пароль');
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new UnauthorizedError('Неверный email или пароль');
  }

  const token = generateToken(user.id);
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    token,
  };
}

function generateToken(userId) {
  return jwt.sign({ userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

module.exports = { register, login, generateToken };
