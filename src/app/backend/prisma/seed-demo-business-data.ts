import { PaymentMethod, PaymentStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const batchTag = 'DUMMY-BUSINESS-SEED';

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function main() {
  const existingSale = await prisma.sale.findFirst({
    where: { invoiceNumber: { startsWith: 'DUMMY-INV-' } },
    select: { id: true },
  });

  if (existingSale) {
    console.log('Dummy customers/suppliers/purchases/sales/shifts already exist. Skipping.');
    return;
  }

  const admin = await prisma.user.findFirst({
    where: { role: 'admin', isActive: true },
    select: { id: true },
  });
  const cashier = await prisma.user.findFirst({
    where: { role: 'cashier', isActive: true },
    select: { id: true },
  });

  if (!cashier) {
    console.log('No active cashier found. Create cashier first.');
    return;
  }

  const customers = await Promise.all([
    prisma.customer.upsert({
      where: { phone: '9000000001' },
      update: { isActive: true },
      create: {
        customerName: 'Ramesh Kumar',
        phone: '9000000001',
        address: 'MG Road, Local Market',
        creditLimit: 5000,
        outstandingBalance: 0,
      },
    }),
    prisma.customer.upsert({
      where: { phone: '9000000002' },
      update: { isActive: true },
      create: {
        customerName: 'Priya Sharma',
        phone: '9000000002',
        address: 'Station Road',
        creditLimit: 3000,
        outstandingBalance: 250,
      },
    }),
    prisma.customer.upsert({
      where: { phone: '9000000003' },
      update: { isActive: true },
      create: {
        customerName: 'Amit Stores',
        phone: '9000000003',
        address: 'Wholesale Lane',
        creditLimit: 10000,
        outstandingBalance: 0,
      },
    }),
  ]);

  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: {
        supplierName: 'Metro Wholesale Mart',
        contactPerson: 'Sanjay',
        phone: '9111111111',
        email: 'metro@example.com',
        address: 'Industrial Area',
        gstNumber: '29ABCDE1234F1Z5',
      },
    }),
    prisma.supplier.create({
      data: {
        supplierName: 'Fresh Dairy Distributors',
        contactPerson: 'Neha',
        phone: '9222222222',
        email: 'dairy@example.com',
        address: 'Milk Colony',
        gstNumber: '29ABCDE5678F1Z2',
      },
    }),
  ]);

  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { id: true, productName: true, purchasePrice: true, retailPrice: true, gstPercentage: true, currentStock: true, reorderLevel: true },
    orderBy: { productName: 'asc' },
    take: 18,
  });

  if (products.length < 6) {
    console.log('Not enough products found. Seed products first.');
    return;
  }

  const shifts = await Promise.all([
    prisma.cashierShift.create({
      data: {
        cashierId: cashier.id,
        startTime: daysAgo(2),
        endTime: daysAgo(2),
        startingCash: 1000,
        endingCash: 4260,
        totalSales: 3260,
        cashSales: 2510,
        upiSales: 750,
        shiftClosed: true,
        closedBy: admin?.id,
      },
    }),
    prisma.cashierShift.create({
      data: {
        cashierId: cashier.id,
        startTime: daysAgo(1),
        endTime: daysAgo(1),
        startingCash: 1200,
        endingCash: 3890,
        totalSales: 2690,
        cashSales: 1890,
        upiSales: 800,
        shiftClosed: true,
        closedBy: admin?.id,
      },
    }),
    prisma.cashierShift.create({
      data: {
        cashierId: cashier.id,
        startingCash: 1500,
        shiftClosed: false,
      },
    }),
  ]);

  for (let purchaseIndex = 0; purchaseIndex < 2; purchaseIndex += 1) {
    const purchaseProducts = products.slice(purchaseIndex * 4, purchaseIndex * 4 + 4);
    const items = purchaseProducts.map((product, itemIndex) => {
      const quantity = 10 + itemIndex * 5;
      const purchasePrice = Number(product.purchasePrice);
      const gstAmount = Number((purchasePrice * quantity * 0.05).toFixed(2));
      return {
        productId: product.id,
        quantity,
        purchasePrice,
        gstAmount,
        totalAmount: Number((purchasePrice * quantity + gstAmount).toFixed(2)),
      };
    });

    const purchase = await prisma.purchase.create({
      data: {
        supplierId: suppliers[purchaseIndex].id,
        purchaseInvoiceNumber: `DUMMY-PO-${String(purchaseIndex + 1).padStart(3, '0')}`,
        totalAmount: items.reduce((sum, item) => sum + item.totalAmount, 0),
        paymentStatus: purchaseIndex === 0 ? 'paid' : 'partial',
        notes: `${batchTag}: sample purchase`,
        createdBy: admin?.id,
        createdAt: daysAgo(3 - purchaseIndex),
        items: { create: items },
      },
    });

    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) continue;
      const newStock = Number(product.currentStock) + Number(item.quantity);
      await prisma.product.update({ where: { id: item.productId }, data: { currentStock: newStock } });
      await prisma.inventoryLog.create({
        data: {
          productId: item.productId,
          actionType: 'purchase',
          quantityChanged: item.quantity,
          previousStock: product.currentStock,
          newStock,
          remarks: `${batchTag}: Purchase ${purchase.purchaseInvoiceNumber}`,
          performedBy: admin?.id,
        },
      });
    }
  }

  const salePlans = [
    { customer: customers[0], shift: shifts[0], method: 'cash' as PaymentMethod, status: 'paid' as PaymentStatus, days: 2, items: products.slice(8, 11) },
    { customer: customers[1], shift: shifts[1], method: 'upi' as PaymentMethod, status: 'paid' as PaymentStatus, days: 1, items: products.slice(11, 14) },
    { customer: customers[2], shift: shifts[2], method: 'cash' as PaymentMethod, status: 'partial' as PaymentStatus, days: 0, items: products.slice(14, 17) },
    { customer: null, shift: shifts[2], method: 'cash' as PaymentMethod, status: 'paid' as PaymentStatus, days: 0, items: products.slice(3, 6) },
  ];

  for (let saleIndex = 0; saleIndex < salePlans.length; saleIndex += 1) {
    const plan = salePlans[saleIndex];
    let subtotal = 0;
    let totalGst = 0;

    const saleItems = plan.items.map((product, itemIndex) => {
      const quantity = itemIndex + 1;
      const sellingPrice = Number(product.retailPrice);
      const purchasePrice = Number(product.purchasePrice);
      const itemTotal = sellingPrice * quantity;
      const gstAmount = Number((itemTotal * (Number(product.gstPercentage) / 100)).toFixed(2));
      subtotal += itemTotal;
      totalGst += gstAmount;
      return {
        productId: product.id,
        quantity,
        unitPrice: sellingPrice,
        purchasePrice,
        sellingPrice,
        profitAmount: Number(((sellingPrice - purchasePrice) * quantity).toFixed(2)),
        gstAmount,
        cgst: Number((gstAmount / 2).toFixed(2)),
        sgst: Number((gstAmount / 2).toFixed(2)),
        totalAmount: Number((itemTotal + gstAmount).toFixed(2)),
      };
    });

    const grandTotal = Number((subtotal + totalGst).toFixed(2));
    const amountPaid = plan.status === 'partial' ? Number((grandTotal * 0.55).toFixed(2)) : grandTotal;

    const sale = await prisma.sale.create({
      data: {
        invoiceNumber: `DUMMY-INV-${String(saleIndex + 1).padStart(4, '0')}`,
        customerId: plan.customer?.id,
        cashierId: cashier.id,
        shiftId: plan.shift.id,
        subtotal,
        totalGst,
        grandTotal,
        paymentMethod: plan.method,
        paymentStatus: plan.status,
        createdAt: daysAgo(plan.days),
        items: { create: saleItems },
        payments: {
          create: {
            amountPaid,
            paymentMethod: plan.method,
            notes: `${batchTag}: sample payment`,
            createdBy: cashier.id,
          },
        },
      },
    });

    for (const item of saleItems) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) continue;
      const newStock = Math.max(0, Number(product.currentStock) - Number(item.quantity));
      await prisma.product.update({ where: { id: item.productId }, data: { currentStock: newStock } });
      await prisma.inventoryLog.create({
        data: {
          productId: item.productId,
          actionType: 'sale',
          quantityChanged: -Number(item.quantity),
          previousStock: product.currentStock,
          newStock,
          remarks: `${batchTag}: Sale ${sale.invoiceNumber}`,
          performedBy: cashier.id,
        },
      });
    }

    if (plan.customer && plan.status === 'partial') {
      await prisma.customer.update({
        where: { id: plan.customer.id },
        data: { outstandingBalance: { increment: grandTotal - amountPaid } },
      });
    }
  }

  await prisma.suspendedBill.create({
    data: {
      cashierId: cashier.id,
      customerId: customers[0].id,
      subtotal: 220,
      cartData: [
        { productId: products[0].id, productName: products[0].productName, unitType: 'piece', quantity: 1, sellingPrice: Number(products[0].retailPrice), purchasePrice: Number(products[0].purchasePrice), gstPercentage: Number(products[0].gstPercentage) },
      ],
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  console.log('Dummy business data completed: 3 customers, 2 suppliers, 2 purchases, 4 sales, 3 shifts.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(() => prisma.$disconnect());
