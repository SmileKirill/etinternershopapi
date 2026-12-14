const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const images = {
  'Умные часы FitWatch': 'https://loremflickr.com/600/400/smartwatch?lock=1',
  'Чистый код': 'https://loremflickr.com/600/400/book?lock=2',
  'Node.js в действии': 'https://loremflickr.com/600/400/programming?lock=3',
  'Джинсы Slim Fit': 'https://loremflickr.com/600/400/jeans?lock=4',
  'Футболка Classic': 'https://loremflickr.com/600/400/tshirt?lock=5',
  'Беспроводные наушники SoundMax': 'https://loremflickr.com/600/400/headphones?lock=6',
  'Ноутбук ProBook 14': 'https://loremflickr.com/600/400/laptop?lock=7',
  'Смартфон XPhone 15': 'https://loremflickr.com/600/400/smartphone?lock=8',
};

async function main() {
  for (const [name, imageUrl] of Object.entries(images)) {
    if (!imageUrl.startsWith('https://')) continue;
    await prisma.product.updateMany({ where: { name }, data: { imageUrl } });
  }
}

main().finally(() => prisma.$disconnect());
