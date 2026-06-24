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
import { Category } from '@/types';

export default function CategoriesPage() {
  const toast = useRef<Toast>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [editing, setEditing] = useState<Partial<Category>>({});

  const fetchAll = () => {
    setLoading(true);
    api.get('/categories').then((r) => setCategories(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const save = async () => {
    try {
      if (editing.id) await api.put(`/categories/${editing.id}`, editing);
      else await api.post('/categories', editing);
      toast.current?.show({ severity: 'success', summary: 'Saved' });
      setDialog(false);
      fetchAll();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/categories/${id}`);
      toast.current?.show({ severity: 'success', summary: 'Deleted' });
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
          <h2 className="text-xl font-semibold text-gray-800">Categories</h2>
          <Button label="Add Category" icon="pi pi-plus" onClick={() => { setEditing({}); setDialog(true); }} />
        </div>

        <DataTable value={categories} loading={loading} size="small" className="shadow-sm">
          <Column field="name" header="Name" sortable />
          <Column field="description" header="Description" />
          <Column field="createdAt" header="Created" body={(r) => new Date(r.createdAt).toLocaleDateString('en-IN')} />
          <Column header="Actions" body={(r) => (
            <div className="flex gap-2">
              <Button icon="pi pi-pencil" size="small" text onClick={() => { setEditing({ ...r }); setDialog(true); }} />
              <Button icon="pi pi-trash" size="small" text severity="danger" onClick={() => remove(r.id)} />
            </div>
          )} />
        </DataTable>
      </div>

      <Dialog header={editing.id ? 'Edit Category' : 'Add Category'} visible={dialog} onHide={() => setDialog(false)} style={{ width: '380px' }}>
        <div className="space-y-4 p-2">
          <div>
            <label className="block text-sm font-medium mb-1">Name *</label>
            <InputText value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <InputText value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full" />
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
