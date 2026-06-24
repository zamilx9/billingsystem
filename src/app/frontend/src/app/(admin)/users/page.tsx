'use client';
import { useEffect, useState, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { Message } from 'primereact/message';
import api from '@/lib/api';
import { User } from '@/types';

export default function UsersPage() {
  const toast = useRef<Toast>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(false);
  const [resetDialog, setResetDialog] = useState(false);
  const [editing, setEditing] = useState<any>({});
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [createdLogin, setCreatedLogin] = useState<{ fullName: string; phone: string; password?: string; emailed?: boolean } | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const fetchAll = () => {
    setLoading(true);
    api.get('/users').then((r) => setUsers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const save = async () => {
    try {
      if (editing.id) {
        await api.put(`/users/${editing.id}`, editing);
        toast.current?.show({ severity: 'success', summary: 'Staff Updated' });
      } else {
        const { data } = await api.post('/users', editing);
        setCreatedLogin({
          fullName: data.fullName,
          phone: data.phone,
          password: data.temporaryPassword,
          emailed: !!editing.email && !data.temporaryPassword,
        });
        toast.current?.show({ severity: 'success', summary: editing.role === 'cashier' ? 'Cashier Added' : 'Staff Added' });
      }
      setDialog(false);
      fetchAll();
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const resetPassword = async () => {
    if (!resetTarget) return;
    try {
      const { data } = await api.post('/auth/reset-password', { userId: resetTarget.id });
      toast.current?.show({
        severity: 'success',
        summary: 'Login Email Sent',
        detail: data.emailed ? 'Temporary password sent to the staff email.' : 'Password reset successfully.',
      });
      setResetDialog(false);
    } catch (e: any) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: e.response?.data?.message });
    }
  };

  const toggleStatus = async (id: string) => {
    await api.patch(`/users/${id}/toggle`);
    fetchAll();
  };

  return (
    <AppShell>
      <Toast ref={toast} />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Staff Management</h2>
          <Button label="Add Cashier" icon="pi pi-plus" onClick={() => { setEditing({ role: 'cashier' }); setCreatedLogin(null); setDialog(true); }} />
        </div>

        <DataTable value={users} loading={loading} size="small" className="shadow-sm">
          <Column field="fullName" header="Name" sortable />
          <Column field="phone" header="Phone" />
          <Column field="email" header="Email" />
          <Column field="role" header="Role" body={(r) => <Tag severity={r.role === 'admin' ? 'danger' : 'info'} value={r.role} />} />
          <Column field="lastLogin" header="Last Login" body={(r) => isMounted && r.lastLogin ? new Date(r.lastLogin).toLocaleString('en-IN') : 'Never'} />
          <Column header="Status" body={(r) => <Tag severity={r.isActive ? 'success' : 'secondary'} value={r.isActive ? 'Active' : 'Inactive'} />} />
          <Column header="Actions" body={(r) => (
            <div className="flex gap-2">
              <Button icon="pi pi-pencil" size="small" text onClick={() => { setEditing({ ...r }); setDialog(true); }} />
              <Button icon="pi pi-key" size="small" text severity="warning" tooltip="Reset Password" onClick={() => { setResetTarget(r); setResetDialog(true); }} />
              <Button icon={r.isActive ? 'pi pi-ban' : 'pi pi-check'} size="small" text severity={r.isActive ? 'danger' : 'success'} onClick={() => toggleStatus(r.id)} />
            </div>
          )} />
        </DataTable>
      </div>

      <Dialog header={editing.id ? 'Edit Staff' : 'Add Staff'} visible={dialog} onHide={() => setDialog(false)} style={{ width: '420px' }}>
        <div className="space-y-4 p-2">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name *</label>
            <InputText value={editing.fullName || ''} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone *</label>
            <InputText value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className="w-full" keyfilter="int" maxLength={10} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <InputText value={editing.email || ''} onChange={(e) => setEditing({ ...editing, email: e.target.value })} className="w-full" type="email" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Role *</label>
            <Dropdown value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.value })} options={[{ label: 'Admin', value: 'admin' }, { label: 'Cashier', value: 'cashier' }]} className="w-full" />
          </div>
          {!editing.id && (
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <InputText value={editing.password || ''} onChange={(e) => setEditing({ ...editing, password: e.target.value })} className="w-full" type="password" placeholder="Leave blank to auto-generate and email" />
              <p className="text-xs text-gray-500 mt-1">If you enter an email address, the temporary password can be sent automatically.</p>
            </div>
          )}
          {!editing.id && editing.role === 'cashier' && (
            <Message severity="info" text="This cashier can login from the normal login page after saving." className="w-full" />
          )}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setDialog(false)} />
          <Button label="Save" icon="pi pi-check" onClick={save} />
        </div>
      </Dialog>

      <Dialog header={`Resend Login Email — ${resetTarget?.fullName}`} visible={resetDialog} onHide={() => setResetDialog(false)} style={{ width: '380px' }}>
        <div className="p-2">
          <p className="text-sm text-gray-600">A new temporary password will be generated and emailed to {resetTarget?.email || resetTarget?.phone}. If no email exists, the password will still be reset.</p>
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setResetDialog(false)} />
          <Button label="Resend Email" icon="pi pi-send" onClick={resetPassword} severity="warning" />
        </div>
      </Dialog>

      <Dialog header="Cashier Login Ready" visible={!!createdLogin} onHide={() => setCreatedLogin(null)} style={{ width: '400px' }}>
        {createdLogin && (
          <div className="space-y-3 p-2">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</div>
              <div className="font-semibold text-slate-900">{createdLogin.fullName}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Login Phone</div>
              <div className="font-semibold text-slate-900">{createdLogin.phone}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Password</div>
              <div className="font-mono text-lg font-semibold text-slate-900">
                {createdLogin.password || (createdLogin.emailed ? 'Sent by email' : 'Password saved')}
              </div>
            </div>
          </div>
        )}
        <div className="flex justify-end mt-4">
          <Button label="Done" icon="pi pi-check" onClick={() => setCreatedLogin(null)} />
        </div>
      </Dialog>
    </AppShell>
  );
}
