const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const images = {
  'Умные часы FitWatch': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRI0TRmqAVFoaP22Tz8urmrAize4AKGe3L29YWSRyAI0ccypFyEU02VPdE&s=10',
  'Чистый код': 'https://s.f.kz/prod/1132/1131125_1000.jpg',
  'Node.js в действии': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMtGYQ7MWtPzmFgZpPLwkQZUw0sXadN3OpxNiw70ym8GwygagXdvKUxIH5&s=10',
  'Джинсы Slim Fit': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7w6eSn7vJSB-B7JigeShv8FXs3VX4oyuZzkEa5ld4BQ&s',
  'Футболка Classic': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_0_K78NY4Nn4mgEWacMZrxeKadTTvluTJWuTD3BvhPQ&s',
  'Беспроводные наушники SoundMax': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQvPRZRfNn9bmNLVPHGtYI96PfBFSYu2kADKFsAi4S9FAHgv6Au_Zf7pk&s=10',
  'Ноутбук ProBook 14': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTesA9a6NYJzDpdBZt9jQoiT8CGK5_LIoR7Uat7I56rg&s',
  'Смартфон XPhone 15': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0GQcxue2GbNM2C3a8CaxkvzOT9ywBupXv0ZWBvzIpBAvVTj9pr8CpIfw&s=10',
};

async function main() {
  for (const [name, imageUrl] of Object.entries(images)) {
    if (!imageUrl.startsWith('https://')) continue;
    await prisma.product.updateMany({ where: { name }, data: { imageUrl } });
  }
}

main().finally(() => prisma.$disconnect());
