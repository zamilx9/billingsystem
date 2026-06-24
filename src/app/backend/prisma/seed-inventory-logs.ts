import { ActionType, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const batchTag = 'DUMMY-INVENTORY-SEED';

const actions: Array<{ type: ActionType; quantity: number; note: string }> = [
  { type: 'purchase', quantity: 25, note: 'Opening purchase stock' },
  { type: 'manual_adjustment', quantity: 5, note: 'Shelf count correction' },
  { type: 'sale', quantity: -3, note: 'Sample counter sale' },
  { type: 'damage', quantity: -2, note: 'Damaged packet write-off' },
  { type: 'return', quantity: 4, note: 'Customer return accepted' },
  { type: 'expiry', quantity: -1, note: 'Expired item removed' },
];

async function main() {
  const existing = await prisma.inventoryLog.count({
    where: { remarks: { contains: batchTag } },
  });

  if (existing > 0) {
    console.log(`Dummy inventory logs already exist (${existing}). Skipping.`);
    return;
  }

  const performer = await prisma.user.findFirst({
    where: { role: 'admin', isActive: true },
    select: { id: true },
  });

  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { id: true, productName: true, currentStock: true },
    orderBy: { productName: 'asc' },
    take: 60,
  });

  if (products.length === 0) {
    console.log('No active products found. Seed products first.');
    return;
  }

  let created = 0;

  await prisma.$transaction(async (tx) => {
    for (let index = 0; index < products.length; index += 1) {
      const product = products[index];
      const action = actions[index % actions.length];
      const previousStock = Number(product.currentStock);
      const nextStock = Math.max(0, previousStock + action.quantity);

      await tx.product.update({
        where: { id: product.id },
        data: { currentStock: nextStock },
      });

      await tx.inventoryLog.create({
        data: {
          productId: product.id,
          actionType: action.type,
          quantityChanged: action.quantity,
          previousStock,
          newStock: nextStock,
          performedBy: performer?.id,
          remarks: `${batchTag}: ${action.note}`,
        },
      });

      created += 1;
    }
  });

  console.log(`Dummy inventory seed completed: ${created} logs created.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(() => prisma.$disconnect());
