'use client';
import { useEffect, useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import api from '@/lib/api';
import { Supplier } from '@/types';

export default function SuppliersPage() {
  const toast = useRef<Toast>(null);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Partial<Supplier>>({});

  const fetchAll = () => {
    setLoading(true);
    api.get('/suppliers').then((r) => setSuppliers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const save = async () => {
    try {
      if (editing.id) await api.put(`/suppliers/${editing.id}`, editing);
      else await api.post('/suppliers', editing);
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
          <h2 className="text-xl font-semibold text-gray-800">Suppliers</h2>
          <Button label="Add Supplier" icon="pi pi-plus" onClick={() => { setEditing({}); setDialog(true); }} />
        </div>

        <DataTable value={suppliers} loading={loading} size="small" className="shadow-sm" paginator rows={20}>
          <Column field="supplierName" header="Name" sortable />
          <Column field="contactPerson" header="Contact Person" />
          <Column field="phone" header="Phone" />
          <Column field="email" header="Email" />
          <Column field="gstNumber" header="GST No." />
          <Column field="outstandingBalance" header="Outstanding" body={(r) => `₹${r.outstandingBalance}`} />
          <Column header="Actions" body={(r) => (
            <Button icon="pi pi-pencil" size="small" text onClick={() => { setEditing({ ...r }); setDialog(true); }} />
          )} />
        </DataTable>
      </div>

      <Dialog header={editing.id ? 'Edit Supplier' : 'Add Supplier'} visible={dialog} onHide={() => setDialog(false)} style={{ width: '480px' }}>
        <div className="grid grid-cols-2 gap-4 p-2">
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Supplier Name *</label>
            <InputText value={editing.supplierName || ''} onChange={(e) => setEditing({ ...editing, supplierName: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contact Person</label>
            <InputText value={editing.contactPerson || ''} onChange={(e) => setEditing({ ...editing, contactPerson: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <InputText value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className="w-full" keyfilter="int" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <InputText value={editing.email || ''} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="w-full" type="email" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">GST Number</label>
            <InputText value={editing.gstNumber || ''} onChange={(e) => setEditing({ ...editing, gstNumber: e.target.value })} className="w-full" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">Address</label>
            <InputText value={editing.address || ''} onChange={(e) => setEditing({ ...editing, address: e.target.value })} className="w-full" />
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
