'use client';
import { useEffect, useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import { AutoComplete } from 'primereact/autocomplete';
import api from '@/lib/api';
import { Product } from '@/types';

export default function InventoryPage() {
  const toast = useRef<Toast>(null);
  const productSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const productSearchAbort = useRef<AbortController | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [adjDialog, setAdjDialog] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [productResults, setProductResults] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [total, setTotal] = useState(0);

  const fetchLogs = () => {
    setLoading(true);
    api.get('/inventory/logs', { params: { limit: 30, includeTotal: false } })
      .then((r) => {
        setLogs(r.data.logs);
        setTotal(r.data.total);
      })
      .catch((error: any) => {
        setLogs([]);
        setTotal(0);
        toast.current?.show({
          severity: 'error',
          summary: 'Inventory logs failed',
          detail: error.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : error.response?.data?.message || 'Could not load inventory logs.',
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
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

  const adjust = async () => {
    if (!selectedProduct || qty === 0) return toast.current?.show({ severity: 'warn', summary: 'Select product and quantity' });
    try {
      await api.post('/inventory/adjust', { productId: selectedProduct.id, quantityChanged: qty, remarks });
      toast.current?.show({ severity: 'success', summary: 'Stock Adjusted' });
      setAdjDialog(false);
      setSelectedProduct(null);
      setQty(0);
      setRemarks('');
      fetchLogs();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const actionColors: Record<string, any> = {
    sale: 'danger', purchase: 'success', return: 'info',
    damage: 'warning', expiry: 'warning', manual_adjustment: 'secondary', invoice_cancel: 'info',
  };

  const expiryBody = (row: any) => {
    const expiryDate = row.product?.expiryDate;
    if (!expiryDate) return <span className="text-gray-400">Not set</span>;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);
    const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) return <Tag severity="danger" value={`Expired ${Math.abs(daysLeft)}d ago`} />;
    if (daysLeft === 0) return <Tag severity="danger" value="Expires today" />;
    if (daysLeft <= 7) return <Tag severity="warning" value={`${daysLeft} days left`} />;
    if (daysLeft <= 30) return <Tag severity="info" value={`${daysLeft} days left`} />;
    return <span className="text-gray-700">{daysLeft} days left</span>;
  };

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Inventory Logs</h2>
          <Button label="Manual Adjustment" icon="pi pi-sliders-h" onClick={() => { setSelectedProduct(null); setQty(0); setAdjDialog(true); }} />
        </div>

        <DataTable value={logs} loading={loading} size="small" className="shadow-sm" paginator rows={30}>
          <Column field="createdAt" header="Date" body={(r) => new Date(r.createdAt).toLocaleString('en-IN')} sortable />
          <Column field="product.productName" header="Product" />
          <Column header="Expires In" body={expiryBody} />
          <Column header="Action" body={(r) => <Tag severity={actionColors[r.actionType] || 'secondary'} value={r.actionType.replace('_', ' ')} />} />
          <Column field="quantityChanged" header="Qty Changed" body={(r) => (
            <span className={Number(r.quantityChanged) > 0 ? 'text-green-600' : 'text-red-600'}>
              {Number(r.quantityChanged) > 0 ? '+' : ''}{r.quantityChanged}
            </span>
          )} />
          <Column field="previousStock" header="Prev Stock" />
          <Column field="newStock" header="New Stock" />
          <Column field="performer.fullName" header="By" />
          <Column field="remarks" header="Remarks" />
        </DataTable>
      </div>

      <Dialog header="Manual Stock Adjustment" visible={adjDialog} onHide={() => setAdjDialog(false)} style={{ width: '420px' }}>
        <div className="space-y-4 p-2">
          <div>
            <label className="block text-sm font-medium mb-1">Product *</label>
            {selectedProduct ? (
              <div className="flex items-center justify-between p-2 bg-indigo-50 rounded-lg">
                <div>
                  <div className="font-medium">{selectedProduct.productName}</div>
                  <div className="text-xs text-gray-500">Stock: {selectedProduct.currentStock} {selectedProduct.unitType}</div>
                </div>
                <Button icon="pi pi-times" size="small" text rounded onClick={() => setSelectedProduct(null)} />
              </div>
            ) : (
              <AutoComplete
                value={productSearch}
                suggestions={productResults}
                completeMethod={(e) => { setProductSearch(e.query); searchProducts(e.query); }}
                field="productName"
                onSelect={(e) => { setSelectedProduct(e.value); setProductSearch(''); }}
                placeholder="Search product..."
                className="w-full"
                inputClassName="w-full"
              />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Quantity (use negative to decrease) *</label>
            <InputNumber value={qty} onValueChange={(e) => setQty(e.value ?? 0)} className="w-full" showButtons />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Remarks</label>
            <InputText value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full" placeholder="Reason for adjustment..." />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setAdjDialog(false)} />
          <Button label="Adjust Stock" icon="pi pi-check" onClick={adjust} />
        </div>
      </Dialog>
    </AppShell>
  );
}
