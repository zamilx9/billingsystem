'use client';
import { Sale } from '@/types';

interface Props { sale: Sale; }

export default function InvoicePrint({ sale }: Props) {
  const fmt = (n: number) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <>
      {/* Screen view */}
      <div className="receipt-screen bg-white p-4 font-mono text-sm max-w-md mx-auto">
        <div className="text-center mb-4">
          <h2 className="text-lg font-bold">STORE NAME</h2>
          <p className="text-xs text-gray-500">Grocery Wholesale & Retail</p>
          <p className="text-xs">Phone: XXXXXXXXXX</p>
          <div className="border-t border-dashed my-2" />
          <div className="flex justify-between text-xs">
            <span>Invoice: <strong>{sale.invoiceNumber}</strong></span>
            <span>{new Date(sale.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>
          </div>
          {sale.cashier && <div className="text-xs text-left">Cashier: {sale.cashier.fullName}</div>}
          {sale.customer && <div className="text-xs text-left">Customer: {sale.customer.customerName}</div>}
        </div>

        <div className="border-t border-dashed my-2" />

        <table className="w-full text-xs">
          <thead>
            <tr className="border-b">
              <th className="text-left py-1">Item</th>
              <th className="text-right">Qty</th>
              <th className="text-right">Rate</th>
              <th className="text-right">Amt</th>
            </tr>
          </thead>
          <tbody>
            {sale.items?.map((item, i) => (
              <tr key={i} className="border-b border-dotted">
                <td className="py-1 pr-2">
                  <div>{item.product?.productName}</div>
                  {Number(item.gstAmount) > 0 && (
                    <div className="text-gray-400">GST: ₹{fmt(Number(item.gstAmount))} (CGST ₹{fmt(Number(item.cgst))} + SGST ₹{fmt(Number(item.sgst))})</div>
                  )}
                </td>
                <td className="text-right py-1">{item.quantity}</td>
                <td className="text-right py-1">₹{fmt(Number(item.sellingPrice))}</td>
                <td className="text-right py-1">₹{fmt(Number(item.totalAmount))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t border-dashed my-2" />

        <div className="space-y-1 text-xs">
          <div className="flex justify-between"><span>Subtotal</span><span>₹{fmt(Number(sale.subtotal))}</span></div>
          <div className="flex justify-between"><span>GST Total</span><span>₹{fmt(Number(sale.totalGst))}</span></div>
          {Number(sale.discountValue) > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount ({sale.discountType === 'percentage' ? `${sale.discountValue}%` : 'Fixed'})</span>
              <span>-₹{fmt(Number(sale.discountValue))}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-sm border-t pt-1">
            <span>GRAND TOTAL</span>
            <span>₹{fmt(Number(sale.grandTotal))}</span>
          </div>
          <div className="flex justify-between"><span>Payment</span><span className="capitalize">{sale.paymentMethod} ({sale.paymentStatus})</span></div>
        </div>

        <div className="border-t border-dashed my-3" />
        <div className="text-center text-xs text-gray-500">
          <p>Thank you for shopping!</p>
          <p>Please visit again</p>
        </div>
      </div>

      {/* Print-only receipt (thermal 80mm) */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .receipt, .receipt * { visibility: visible; }
          .receipt {
            position: fixed;
            top: 0; left: 0;
            width: 80mm;
            font-size: 10px;
            font-family: 'Courier New', monospace;
          }
          .no-print { display: none !important; }
        }
      `}</style>
      <div className="receipt hidden print:block">
        {/* Same content, rendered for print */}
        <div className="text-center">
          <strong>STORE NAME</strong><br />
          Grocery Wholesale & Retail<br />
          --------------------------------<br />
          Invoice: {sale.invoiceNumber}<br />
          {new Date(sale.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}<br />
          Cashier: {sale.cashier?.fullName}<br />
          {sale.customer && <>Customer: {sale.customer.customerName}<br /></>}
          --------------------------------
        </div>
        {sale.items?.map((item, i) => (
          <div key={i}>
            {item.product?.productName}<br />
            {`  ${item.quantity} x ₹${fmt(Number(item.sellingPrice))} = ₹${fmt(Number(item.totalAmount))}`}<br />
          </div>
        ))}
        <div>
          --------------------------------<br />
          Subtotal: ₹{fmt(Number(sale.subtotal))}<br />
          GST: ₹{fmt(Number(sale.totalGst))}<br />
          {Number(sale.discountValue) > 0 && <>Discount: -₹{fmt(Number(sale.discountValue))}<br /></>}
          TOTAL: ₹{fmt(Number(sale.grandTotal))}<br />
          Payment: {sale.paymentMethod} ({sale.paymentStatus})<br />
          --------------------------------<br />
          Thank you! Please visit again.
        </div>
      </div>
    </>
  );
}
