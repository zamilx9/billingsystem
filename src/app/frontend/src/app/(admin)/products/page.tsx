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
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { Calendar } from 'primereact/calendar';
import api from '@/lib/api';
import { Product, Category } from '@/types';
import { getProductImage } from '@/lib/productImages';

const unitTypes = ['kg', 'g', 'litre', 'ml', 'piece', 'dozen'].map((v) => ({ label: v, value: v }));

export default function ProductsPage() {
  const toast = useRef<Toast>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(false);
  const [pricingDialog, setPricingDialog] = useState(false);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [pricingTarget, setPricingTarget] = useState<Product | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const [pRes, cRes] = await Promise.all([api.get('/products'), api.get('/categories')]);
    setProducts(pRes.data);
    setCategories(cRes.data);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = products.filter((p) =>
    !search || p.productName.toLowerCase().includes(search.toLowerCase()) || p.barcode?.includes(search) || p.sku?.includes(search)
  );

  const save = async () => {
    try {
      if (editing?.id) {
        await api.put(`/products/${editing.id}`, editing);
      } else {
        await api.post('/products', editing);
      }
      toast.current?.show({ severity: 'success', summary: 'Saved', detail: 'Product saved' });
      setDialog(false);
      fetchAll();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message || 'Save failed' });
    }
  };

  const savePricing = async () => {
    if (!pricingTarget) return;
    try {
      await api.patch(`/products/${pricingTarget.id}/pricing`, pricingTarget);
      toast.current?.show({ severity: 'success', summary: 'Updated', detail: 'Pricing updated' });
      setPricingDialog(false);
      fetchAll();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const deactivate = async (id: string) => {
    await api.delete(`/products/${id}`);
    toast.current?.show({ severity: 'success', summary: 'Deactivated', detail: 'Product deactivated' });
    fetchAll();
  };

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Products</h2>
          <Button label="Add Product" icon="pi pi-plus" onClick={() => { setEditing({}); setDialog(true); }} />
        </div>

        <div className="flex gap-2">
          <span className="p-input-icon-left flex-1">
            <i className="pi pi-search" />
            <InputText value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, SKU, barcode..." className="w-full pl-10" />
          </span>
        </div>

        <DataTable value={filtered} loading={loading} paginator rows={20} size="small" className="shadow-sm rounded-xl overflow-hidden">
          <Column header="" body={(r: Product) => (
            <img
              src={r.imageUrl || getProductImage(r)}
              alt={r.productName}
              loading="lazy"
              decoding="async"
              className="h-12 w-12 rounded-lg object-cover bg-slate-100"
            />
          )} />
          <Column field="productName" header="Product" sortable />
          <Column field="barcode" header="Barcode" />
          <Column field="category.name" header="Category" />
          <Column field="unitType" header="Unit" />
          <Column field="currentStock" header="Stock" body={(r) => `${r.currentStock} ${r.unitType}`} sortable />
          <Column field="retailPrice" header="Retail ₹" body={(r) => `₹${r.retailPrice}`} />
          <Column field="wholesalePrice" header="Wholesale ₹" body={(r) => r.wholesalePrice ? `₹${r.wholesalePrice}` : '-'} />
          <Column field="gstPercentage" header="GST%" body={(r) => `${r.gstPercentage}%`} />
          <Column header="Status" body={(r) => (
            <Tag severity={Number(r.currentStock) <= Number(r.reorderLevel) ? 'danger' : 'success'}
              value={Number(r.currentStock) <= Number(r.reorderLevel) ? 'Low Stock' : 'OK'} />
          )} />
          <Column header="Actions" body={(r) => (
            <div className="flex gap-2">
              <Button icon="pi pi-pencil" size="small" text onClick={() => { setEditing({ ...r }); setDialog(true); }} />
              <Button icon="pi pi-percentage" size="small" text severity="warning" onClick={() => { setPricingTarget({ ...r }); setPricingDialog(true); }} />
              <Button icon="pi pi-trash" size="small" text severity="danger" onClick={() => deactivate(r.id)} />
            </div>
          )} />
        </DataTable>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog header={editing?.id ? 'Edit Product' : 'Add Product'} visible={dialog} onHide={() => setDialog(false)} style={{ width: '600px' }}>
        <div className="grid grid-cols-2 gap-4 p-2">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Product Name *</label>
            <InputText value={editing?.productName || ''} onChange={(e) => setEditing({ ...editing, productName: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">SKU</label>
            <InputText value={editing?.sku || ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Barcode</label>
            <InputText value={editing?.barcode || ''} onChange={(e) => setEditing({ ...editing, barcode: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <Dropdown value={editing?.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.value })}
              options={categories.map((c) => ({ label: c.name, value: c.id }))} className="w-full" placeholder="Select category" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Unit Type *</label>
            <Dropdown value={editing?.unitType} onChange={(e) => setEditing({ ...editing, unitType: e.value })} options={unitTypes} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Purchase Price ₹ *</label>
            <InputNumber value={editing?.purchasePrice} onValueChange={(e) => setEditing({ ...editing, purchasePrice: e.value ?? 0 })} mode="currency" currency="INR" locale="en-IN" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Retail Price ₹ *</label>
            <InputNumber value={editing?.retailPrice} onValueChange={(e) => setEditing({ ...editing, retailPrice: e.value ?? 0 })} mode="currency" currency="INR" locale="en-IN" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Wholesale Price ₹</label>
            <InputNumber value={editing?.wholesalePrice} onValueChange={(e) => setEditing({ ...editing, wholesalePrice: e.value ?? undefined })} mode="currency" currency="INR" locale="en-IN" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">GST %</label>
            <InputNumber value={editing?.gstPercentage ?? 0} onValueChange={(e) => setEditing({ ...editing, gstPercentage: e.value ?? 0 })} suffix="%" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Current Stock</label>
            <InputNumber value={editing?.currentStock ?? 0} onValueChange={(e) => setEditing({ ...editing, currentStock: e.value ?? 0 })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Reorder Level</label>
            <InputNumber value={editing?.reorderLevel ?? 0} onValueChange={(e) => setEditing({ ...editing, reorderLevel: e.value ?? 0 })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Expiry Date</label>
            <Calendar value={editing?.expiryDate ? new Date(editing.expiryDate) : null} onChange={(e) => setEditing({ ...editing, expiryDate: e.value?.toISOString() })} className="w-full" dateFormat="dd/mm/yy" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setDialog(false)} />
          <Button label="Save" icon="pi pi-check" onClick={save} />
        </div>
      </Dialog>

      {/* Pricing Dialog */}
      <Dialog header="Update Pricing" visible={pricingDialog} onHide={() => setPricingDialog(false)} style={{ width: '400px' }}>
        <div className="space-y-4 p-2">
          <div>
            <label className="block text-sm font-medium mb-1">Purchase Price ₹</label>
            <InputNumber value={pricingTarget?.purchasePrice} onValueChange={(e) => setPricingTarget(pricingTarget ? { ...pricingTarget, purchasePrice: e.value ?? 0 } : null)} mode="currency" currency="INR" locale="en-IN" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Retail Price ₹</label>
            <InputNumber value={pricingTarget?.retailPrice} onValueChange={(e) => setPricingTarget(pricingTarget ? { ...pricingTarget, retailPrice: e.value ?? 0 } : null)} mode="currency" currency="INR" locale="en-IN" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Wholesale Price ₹</label>
            <InputNumber value={pricingTarget?.wholesalePrice} onValueChange={(e) => setPricingTarget(pricingTarget ? { ...pricingTarget, wholesalePrice: e.value ?? undefined } : null)} mode="currency" currency="INR" locale="en-IN" className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">GST %</label>
            <InputNumber value={pricingTarget?.gstPercentage ?? 0} onValueChange={(e) => setPricingTarget(pricingTarget ? { ...pricingTarget, gstPercentage: e.value ?? 0 } : null)} suffix="%" className="w-full" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setPricingDialog(false)} />
          <Button label="Update Pricing" icon="pi pi-check" onClick={savePricing} severity="warning" />
        </div>
      </Dialog>
    </AppShell>
  );
}
