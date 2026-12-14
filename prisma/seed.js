const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@shop.local' },
    update: {},
    create: {
      email: 'admin@shop.local',
      password: adminPassword,
      name: 'Администратор',
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@shop.local' },
    update: {},
    create: {
      email: 'user@shop.local',
      password: userPassword,
      name: 'Покупатель',
      role: 'USER',
    },
  });

  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Электроника' },
      update: {},
      create: { name: 'Электроника', description: 'Гаджеты и техника' },
    }),
    prisma.category.upsert({
      where: { name: 'Одежда' },
      update: {},
      create: { name: 'Одежда', description: 'Мужская и женская одежда' },
    }),
    prisma.category.upsert({
      where: { name: 'Книги' },
      update: {},
      create: { name: 'Книги', description: 'Художественная и техническая литература' },
    }),
  ]);

  const productsData = [
    {
      name: 'Смартфон XPhone 15',
      description: 'Флагманский смартфон с отличной камерой',
      price: 79990,
      stock: 25,
      categoryId: categories[0].id,
    },
    {
      name: 'Ноутбук ProBook 14',
      description: 'Лёгкий ноутбук для работы и учёбы',
      price: 89990,
      stock: 12,
      categoryId: categories[0].id,
    },
    {
      name: 'Беспроводные наушники SoundMax',
      description: 'Шумоподавление и 30 часов автономности',
      price: 12990,
      stock: 50,
      categoryId: categories[0].id,
    },
    {
      name: 'Футболка Classic',
      description: 'Хлопковая футболка, размер M',
      price: 1990,
      stock: 100,
      categoryId: categories[1].id,
    },
    {
      name: 'Джинсы Slim Fit',
      description: 'Классические джинсы синего цвета',
      price: 4990,
      stock: 40,
      categoryId: categories[1].id,
    },
    {
      name: 'Node.js в действии',
      description: 'Практическое руководство по Node.js',
      price: 2490,
      stock: 30,
      categoryId: categories[2].id,
    },
    {
      name: 'Чистый код',
      description: 'Роберт Мартин — классика программирования',
      price: 2190,
      stock: 20,
      categoryId: categories[2].id,
    },
    {
      name: 'Умные часы FitWatch',
      description: 'Мониторинг здоровья и уведомления',
      price: 15990,
      stock: 18,
      categoryId: categories[0].id,
    },
  ];

  for (const p of productsData) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.product.create({ data: p });
    }
  }

  console.log('Seed completed.');
  console.log('Admin: admin@shop.local / admin123');
  console.log('User:  user@shop.local / user123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
