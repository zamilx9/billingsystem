'use client';
import { useEffect, useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import api from '@/lib/api';
import { Customer } from '@/types';

export default function CustomersPage() {
  const toast = useRef<Toast>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Partial<Customer>>({});

  const fetchAll = () => {
    setLoading(true);
    api.get('/customers').then((r) => setCustomers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = customers.filter((c) =>
    !search || c.customerName.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)
  );

  const save = async () => {
    try {
      if (editing.id) await api.put(`/customers/${editing.id}`, editing);
      else await api.post('/customers', editing);
      toast.current?.show({ severity: 'success', summary: 'Saved' });
      setDialog(false);
      fetchAll();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Customers (Udhaar)</h2>
          <Button label="Add Customer" icon="pi pi-plus" onClick={() => { setEditing({}); setDialog(true); }} />
        </div>

        <span className="p-input-icon-left w-full md:w-80">
          <i className="pi pi-search" />
          <InputText value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." className="w-full pl-10" />
        </span>

        <DataTable value={filtered} loading={loading} paginator rows={20} size="small" className="shadow-sm">
          <Column field="customerName" header="Name" sortable />
          <Column field="phone" header="Phone" />
          <Column field="outstandingBalance" header="Outstanding" body={(r) => (
            <span className={Number(r.outstandingBalance) > 0 ? 'text-red-600 font-semibold' : ''}>
              ₹{Number(r.outstandingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
          )} sortable />
          <Column field="creditLimit" header="Credit Limit" body={(r) => `₹${r.creditLimit}`} />
          <Column header="Status" body={(r) => (
            Number(r.outstandingBalance) > 0
              ? <Tag severity="warning" value="Has Udhaar" />
              : <Tag severity="success" value="Clear" />
          )} />
          <Column header="Actions" body={(r) => (
            <Button icon="pi pi-pencil" size="small" text onClick={() => { setEditing({ ...r }); setDialog(true); }} />
          )} />
        </DataTable>
      </div>

      <Dialog header={editing.id ? 'Edit Customer' : 'Add Customer'} visible={dialog} onHide={() => setDialog(false)} style={{ width: '420px' }}>
        <div className="space-y-4 p-2">
          <div>
            <label className="block text-sm font-medium mb-1">Name *</label>
            <InputText value={editing.customerName || ''} onChange={(e) => setEditing({ ...editing, customerName: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <InputText value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className="w-full" keyfilter="int" maxLength={10} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Address</label>
            <InputText value={editing.address || ''} onChange={(e) => setEditing({ ...editing, address: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Credit Limit ₹</label>
            <InputNumber value={editing.creditLimit ?? 0} onValueChange={(e) => setEditing({ ...editing, creditLimit: e.value ?? 0 })} mode="currency" currency="INR" locale="en-IN" className="w-full" />
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setDialog(false)} />
          <Button label="Save" icon="pi pi-check" onClick={save} />
        </div>
      </Dialog>
    </AppShell>
  );
}
