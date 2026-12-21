import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Unbox PostgreSQL database...');

  const categories = [
    {
      slug: 'smartphones',
      icon: 'Smartphone',
      sortOrder: 1,
      name: { uz: 'Smartfonlar', 'uz-cyrl': 'Смартфонлар', ru: 'Смартфоны' },
    },
    {
      slug: 'laptops',
      icon: 'Laptop',
      sortOrder: 2,
      name: { uz: 'Noutbuklar', 'uz-cyrl': 'Ноутбуклар', ru: 'Ноутбуки' },
    },
    {
      slug: 'smartwatches',
      icon: 'Watch',
      sortOrder: 3,
      name: { uz: 'Smart-soatlar', 'uz-cyrl': 'Смарт-соатлар', ru: 'Смарт-часы' },
    },
    {
      slug: 'audio',
      icon: 'Headphones',
      sortOrder: 4,
      name: { uz: 'Audio va quloqchinlar', 'uz-cyrl': 'Аудио ва қулоқчинлар', ru: 'Аудио и наушники' },
    },
    {
      slug: 'tablets',
      icon: 'Tablet',
      sortOrder: 5,
      name: { uz: 'Planshetlar', 'uz-cyrl': 'Планшетлар', ru: 'Планшеты' },
    },
    {
      slug: 'accessories',
      icon: 'Cable',
      sortOrder: 6,
      name: { uz: 'Aksessuarlar', 'uz-cyrl': 'Аксессуарлар', ru: 'Аксессуары' },
    },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  const brands = ['Apple', 'Samsung', 'Lenovo', 'ASUS', 'Xiaomi', 'Sony', 'Dyson'];
  for (const name of brands) {
    const slug = name.toLowerCase();
    await prisma.brand.upsert({
      where: { slug },
      update: { name },
      create: { slug, name },
    });
  }

  console.log('Seed completed. Run API with DB_DRIVER=postgres to load full catalog.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
