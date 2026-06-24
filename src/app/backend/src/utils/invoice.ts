import prisma from './prisma';

export async function generateInvoiceNumber(): Promise<string> {
  const today = new Date();
  const datePart = today.toISOString().slice(0, 10).replace(/-/g, '');

  const lastInvoice = await prisma.sale.findFirst({
    where: { invoiceNumber: { startsWith: `INV-${datePart}` } },
    orderBy: { invoiceNumber: 'desc' },
  });

  let seq = 1;
  if (lastInvoice) {
    const parts = lastInvoice.invoiceNumber.split('-');
    seq = parseInt(parts[parts.length - 1]) + 1;
  }

  return `INV-${datePart}-${String(seq).padStart(4, '0')}`;
}
