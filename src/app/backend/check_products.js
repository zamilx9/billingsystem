const { PrismaClient } = require('@prisma/client');

(async () => {
  const prisma = new PrismaClient();
  try {
    const count = await prisma.product.count();
    console.log('Products in DB:', count);
  } catch (e) {
    console.error('Error querying products:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
})();
