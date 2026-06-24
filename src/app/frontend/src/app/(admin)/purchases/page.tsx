'use client';
import { useEffect, useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import { AutoComplete } from 'primereact/autocomplete';
import api from '@/lib/api';
import { Supplier, Product } from '@/types';

interface PurchaseItem { productId: string; productName: string; quantity: number; purchasePrice: number; gstAmount: number; totalAmount: number; }

export default function PurchasesPage() {
  const toast = useRef<Toast>(null);
  const productSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const productSearchAbort = useRef<AbortController | null>(null);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [supplierId, setSupplierId] = useState<string>('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'partial' | 'unpaid'>('paid');
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [productResults, setProductResults] = useState<Product[]>([]);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([api.get('/purchases'), api.get('/suppliers')]).then(([p, s]) => {
      setPurchases(p.data);
      setSuppliers(s.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAll();
    return () => {
      if (productSearchTimer.current) clearTimeout(productSearchTimer.current);
      productSearchAbort.current?.abort();
    };
  }, []);

  const searchProducts = async (q: string) => {
    if (productSearchTimer.current) clearTimeout(productSearchTimer.current);
    productSearchAbort.current?.abort();

    if (q.trim().length < 2) {
      setProductResults([]);
      return;
    }

    productSearchTimer.current = setTimeout(async () => {
      try {
        const controller = new AbortController();
        productSearchAbort.current = controller;
        const { data } = await api.get('/products', {
          params: { search: q.trim(), limit: 8, includeTotal: false },
          signal: controller.signal,
        });
        setProductResults(data);
      } catch (error: any) {
        if (error.code !== 'ERR_CANCELED') setProductResults([]);
      }
    }, 300);
  };

  const addItem = (product: Product) => {
    setItems((prev) => [...prev, {
      productId: product.id, productName: product.productName,
      quantity: 1, purchasePrice: Number(product.purchasePrice), gstAmount: 0, totalAmount: Number(product.purchasePrice),
    }]);
    setProductSearch('');
  };

  const updateItem = (idx: number, field: keyof PurchaseItem, value: number) => {
    setItems((prev) => prev.map((item, i) => {
      if (i !== idx) return item;
      const updated = { ...item, [field]: value };
      updated.totalAmount = updated.quantity * updated.purchasePrice + updated.gstAmount;
      return updated;
    }));
  };

  const save = async () => {
    if (!supplierId || items.length === 0) return toast.current?.show({ severity: 'warn', summary: 'Fill all fields' });
    try {
      await api.post('/purchases', { supplierId, purchaseInvoiceNumber: invoiceNo, items, paymentStatus });
      toast.current?.show({ severity: 'success', summary: 'Purchase recorded. Stock updated.' });
      setDialog(false);
      setItems([]);
      fetchAll();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const totalAmount = items.reduce((s, i) => s + i.totalAmount, 0);

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Purchases</h2>
          <Button label="New Purchase" icon="pi pi-plus" onClick={() => { setItems([]); setSupplierId(''); setInvoiceNo(''); setDialog(true); }} />
        </div>

        <DataTable value={purchases} loading={loading} size="small" className="shadow-sm" paginator rows={20}>
          <Column field="createdAt" header="Date" body={(r) => new Date(r.createdAt).toLocaleDateString('en-IN')} sortable />
          <Column field="supplier.supplierName" header="Supplier" />
          <Column field="purchaseInvoiceNumber" header="Invoice No." />
          <Column field="totalAmount" header="Total" body={(r) => `₹${r.totalAmount}`} />
          <Column field="paymentStatus" header="Payment" body={(r) => (
            <Tag severity={r.paymentStatus === 'paid' ? 'success' : r.paymentStatus === 'partial' ? 'warning' : 'danger'} value={r.paymentStatus} />
          )} />
          <Column field="items" header="Items" body={(r) => `${r.items?.length || 0} products`} />
        </DataTable>
      </div>

      <Dialog header="New Purchase Entry" visible={dialog} onHide={() => setDialog(false)} style={{ width: '700px' }}>
        <div className="space-y-4 p-2">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Supplier *</label>
              <Dropdown value={supplierId} onChange={(e) => setSupplierId(e.value)}
                options={suppliers.map((s) => ({ label: s.supplierName, value: s.id }))} className="w-full" placeholder="Select supplier" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Invoice No.</label>
              <InputText value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} className="w-full" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Payment Status</label>
              <Dropdown value={paymentStatus} onChange={(e) => setPaymentStatus(e.value)}
                options={[{ label: 'Paid', value: 'paid' }, { label: 'Partial', value: 'partial' }, { label: 'Unpaid', value: 'unpaid' }]} className="w-full" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Add Products</label>
            <AutoComplete
              value={productSearch}
              suggestions={productResults}
              completeMethod={(e) => { setProductSearch(e.query); searchProducts(e.query); }}
              field="productName"
              onSelect={(e) => addItem(e.value)}
              placeholder="Search product to add..."
              className="w-full"
              inputClassName="w-full"
            />
          </div>

          {items.length > 0 && (
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-2">Product</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Price ₹</th>
                  <th className="p-2">GST ₹</th>
                  <th className="p-2">Total ₹</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={idx} className="border-b">
                    <td className="p-2">{item.productName}</td>
                    <td className="p-2"><InputNumber value={item.quantity} onValueChange={(e) => updateItem(idx, 'quantity', e.value ?? 1)} min={0.001} className="w-24" /></td>
                    <td className="p-2"><InputNumber value={item.purchasePrice} onValueChange={(e) => updateItem(idx, 'purchasePrice', e.value ?? 0)} className="w-28" /></td>
                    <td className="p-2"><InputNumber value={item.gstAmount} onValueChange={(e) => updateItem(idx, 'gstAmount', e.value ?? 0)} className="w-24" /></td>
                    <td className="p-2 font-semibold">₹{item.totalAmount.toFixed(2)}</td>
                    <td className="p-2"><Button icon="pi pi-times" size="small" text severity="danger" onClick={() => setItems((p) => p.filter((_, i) => i !== idx))} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-bold bg-gray-50">
                  <td colSpan={4} className="p-2 text-right">Total:</td>
                  <td className="p-2">₹{totalAmount.toFixed(2)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          )}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setDialog(false)} />
          <Button label="Save Purchase" icon="pi pi-check" onClick={save} />
        </div>
      </Dialog>
    </AppShell>
  );
}
